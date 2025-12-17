import { google, gmail_v1 } from "googleapis";
import { OAuth2Client } from "google-auth-library";
import { db, gmailTokens, emailCache } from "./db";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/gmail.modify",
];

export function getOAuth2Client() {
  return new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

export function getAuthUrl(workspaceId: string) {
  const oauth2Client = getOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent",
    state: workspaceId,
  });
}

export async function handleOAuthCallback(code: string, workspaceId: string) {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);

  if (!tokens.access_token || !tokens.refresh_token) {
    throw new Error("Failed to get tokens");
  }

  oauth2Client.setCredentials(tokens);

  // Get user email
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });
  const profile = await gmail.users.getProfile({ userId: "me" });
  const email = profile.data.emailAddress;

  if (!email) {
    throw new Error("Failed to get email address");
  }

  // Delete existing token for this workspace
  await db
    .delete(gmailTokens)
    .where(eq(gmailTokens.workspaceId, workspaceId));

  // Store new token
  await db.insert(gmailTokens).values({
    id: randomUUID(),
    workspaceId,
    email,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: new Date(tokens.expiry_date ?? Date.now() + 3600000),
  });

  return { email };
}

export async function getGmailClient(workspaceId: string): Promise<gmail_v1.Gmail | null> {
  const tokenRecord = await db
    .select()
    .from(gmailTokens)
    .where(eq(gmailTokens.workspaceId, workspaceId))
    .limit(1)
    .then((r) => r[0]);

  if (!tokenRecord) {
    return null;
  }

  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: tokenRecord.accessToken,
    refresh_token: tokenRecord.refreshToken,
    expiry_date: tokenRecord.expiresAt.getTime(),
  });

  // Check if token needs refresh
  if (tokenRecord.expiresAt.getTime() < Date.now()) {
    try {
      const { credentials } = await oauth2Client.refreshAccessToken();
      if (credentials.access_token) {
        await db
          .update(gmailTokens)
          .set({
            accessToken: credentials.access_token,
            expiresAt: new Date(credentials.expiry_date ?? Date.now() + 3600000),
            updatedAt: new Date(),
          })
          .where(eq(gmailTokens.id, tokenRecord.id));
      }
    } catch (error) {
      console.error("Failed to refresh token:", error);
      return null;
    }
  }

  return google.gmail({ version: "v1", auth: oauth2Client });
}

export interface EmailMessage {
  id: string;
  threadId: string;
  from: string;
  to: string;
  cc: string;
  subject: string;
  snippet: string;
  body: string;
  receivedAt: Date;
  isRead: boolean;
  labels: string[];
}

export async function fetchEmails(
  workspaceId: string,
  options: {
    query?: string;
    maxResults?: number;
    labelId?: string;
  } = {}
): Promise<EmailMessage[]> {
  const gmail = await getGmailClient(workspaceId);
  if (!gmail) {
    throw new Error("Gmail not connected");
  }

  const { query = "is:unread", maxResults = 20, labelId } = options;

  const listParams: gmail_v1.Params$Resource$Users$Messages$List = {
    userId: "me",
    maxResults,
    q: query,
  };

  if (labelId) {
    listParams.labelIds = [labelId];
  }

  const response = await gmail.users.messages.list(listParams);
  const messages = response.data.messages || [];

  const emails: EmailMessage[] = [];

  for (const message of messages) {
    if (!message.id) continue;

    // Check cache first
    const cached = await db
      .select()
      .from(emailCache)
      .where(
        and(
          eq(emailCache.id, message.id),
          eq(emailCache.workspaceId, workspaceId)
        )
      )
      .limit(1)
      .then((r) => r[0]);

    if (cached) {
      emails.push({
        id: cached.id,
        threadId: cached.threadId,
        from: cached.from,
        to: cached.to,
        cc: cached.cc ?? "",
        subject: cached.subject,
        snippet: cached.snippet ?? "",
        body: cached.body ?? "",
        receivedAt: cached.receivedAt,
        isRead: cached.isRead,
        labels: cached.labels ?? [],
      });
      continue;
    }

    // Fetch full message
    const fullMessage = await gmail.users.messages.get({
      userId: "me",
      id: message.id,
      format: "full",
    });

    const headers = fullMessage.data.payload?.headers || [];
    const getHeader = (name: string) =>
      headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

    const email: EmailMessage = {
      id: message.id,
      threadId: fullMessage.data.threadId || "",
      from: getHeader("from"),
      to: getHeader("to"),
      cc: getHeader("cc"),
      subject: getHeader("subject"),
      snippet: fullMessage.data.snippet || "",
      body: extractBody(fullMessage.data.payload),
      receivedAt: new Date(parseInt(fullMessage.data.internalDate || "0")),
      isRead: !fullMessage.data.labelIds?.includes("UNREAD"),
      labels: fullMessage.data.labelIds || [],
    };

    // Cache the email
    await db.insert(emailCache).values({
      id: email.id,
      workspaceId,
      threadId: email.threadId,
      from: email.from,
      to: email.to,
      cc: email.cc,
      subject: email.subject,
      snippet: email.snippet,
      body: email.body,
      receivedAt: email.receivedAt,
      isRead: email.isRead,
      labels: email.labels,
    });

    emails.push(email);
  }

  return emails;
}

function extractBody(payload: gmail_v1.Schema$MessagePart | undefined): string {
  if (!payload) return "";

  // Check for plain text body
  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return Buffer.from(payload.body.data, "base64").toString("utf-8");
  }

  // Check for HTML body
  if (payload.mimeType === "text/html" && payload.body?.data) {
    const html = Buffer.from(payload.body.data, "base64").toString("utf-8");
    // Basic HTML to text conversion
    return html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .trim();
  }

  // Check parts recursively
  if (payload.parts) {
    for (const part of payload.parts) {
      const body = extractBody(part);
      if (body) return body;
    }
  }

  return "";
}

export async function getThread(
  workspaceId: string,
  threadId: string
): Promise<EmailMessage[]> {
  const gmail = await getGmailClient(workspaceId);
  if (!gmail) {
    throw new Error("Gmail not connected");
  }

  const response = await gmail.users.threads.get({
    userId: "me",
    id: threadId,
    format: "full",
  });

  const messages = response.data.messages || [];
  const emails: EmailMessage[] = [];

  for (const message of messages) {
    const headers = message.payload?.headers || [];
    const getHeader = (name: string) =>
      headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

    emails.push({
      id: message.id || "",
      threadId: message.threadId || "",
      from: getHeader("from"),
      to: getHeader("to"),
      cc: getHeader("cc"),
      subject: getHeader("subject"),
      snippet: message.snippet || "",
      body: extractBody(message.payload),
      receivedAt: new Date(parseInt(message.internalDate || "0")),
      isRead: !message.labelIds?.includes("UNREAD"),
      labels: message.labelIds || [],
    });
  }

  return emails;
}

export async function createDraft(
  workspaceId: string,
  options: {
    to: string;
    cc?: string;
    subject: string;
    body: string;
    threadId?: string;
    inReplyTo?: string;
    references?: string;
  }
) {
  const gmail = await getGmailClient(workspaceId);
  if (!gmail) {
    throw new Error("Gmail not connected");
  }

  const tokenRecord = await db
    .select()
    .from(gmailTokens)
    .where(eq(gmailTokens.workspaceId, workspaceId))
    .limit(1)
    .then((r) => r[0]);

  const from = tokenRecord?.email || "";

  // Filter out the current user's email from CC recipients
  let filteredCc: string | undefined;
  if (options.cc) {
    const ccAddresses = options.cc
      .split(",")
      .map((addr) => addr.trim())
      .filter((addr) => {
        // Extract email from "Name <email>" format or plain email
        const match = addr.match(/<([^>]+)>/) || [null, addr];
        const email = match[1]?.toLowerCase();
        return email !== from.toLowerCase();
      });
    filteredCc = ccAddresses.length > 0 ? ccAddresses.join(", ") : undefined;
  }

  let rawMessage = `From: ${from}\r\nTo: ${options.to}\r\n`;

  if (filteredCc) {
    rawMessage += `Cc: ${filteredCc}\r\n`;
  }

  rawMessage += `Subject: ${options.subject}\r\nContent-Type: text/plain; charset=utf-8\r\n`;

  if (options.inReplyTo) {
    rawMessage += `In-Reply-To: ${options.inReplyTo}\r\n`;
  }
  if (options.references) {
    rawMessage += `References: ${options.references}\r\n`;
  }

  rawMessage += `\r\n${options.body}`;

  const encodedMessage = Buffer.from(rawMessage)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const response = await gmail.users.drafts.create({
    userId: "me",
    requestBody: {
      message: {
        raw: encodedMessage,
        threadId: options.threadId,
      },
    },
  });

  return response.data;
}

export async function sendDraft(workspaceId: string, draftId: string) {
  const gmail = await getGmailClient(workspaceId);
  if (!gmail) {
    throw new Error("Gmail not connected");
  }

  const response = await gmail.users.drafts.send({
    userId: "me",
    requestBody: {
      id: draftId,
    },
  });

  return response.data;
}

export async function markAsRead(workspaceId: string, messageId: string) {
  const gmail = await getGmailClient(workspaceId);
  if (!gmail) {
    throw new Error("Gmail not connected");
  }

  await gmail.users.messages.modify({
    userId: "me",
    id: messageId,
    requestBody: {
      removeLabelIds: ["UNREAD"],
    },
  });

  // Update cache
  await db
    .update(emailCache)
    .set({ isRead: true })
    .where(eq(emailCache.id, messageId));
}

export async function getLabels(workspaceId: string) {
  const gmail = await getGmailClient(workspaceId);
  if (!gmail) {
    throw new Error("Gmail not connected");
  }

  const response = await gmail.users.labels.list({
    userId: "me",
  });

  return response.data.labels || [];
}
