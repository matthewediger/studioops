import Anthropic from "@anthropic-ai/sdk";
import { StyleGuide, Client } from "./db/schema";
import { EmailMessage } from "./gmail";

const anthropic = new Anthropic();

interface GenerateReplyOptions {
  email: EmailMessage;
  thread?: EmailMessage[];
  styleGuide: StyleGuide;
  client?: Client | null;
  additionalContext?: string;
}

export async function generateReply(options: GenerateReplyOptions): Promise<string> {
  const { email, thread, styleGuide, client, additionalContext } = options;

  const systemPrompt = buildSystemPrompt(styleGuide, client);
  const userPrompt = buildUserPrompt(email, thread, additionalContext);

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: userPrompt,
      },
    ],
  });

  const textContent = response.content.find((c) => c.type === "text");
  return textContent?.text ?? "";
}

function buildSystemPrompt(styleGuide: StyleGuide, client?: Client | null): string {
  const parts: string[] = [];

  parts.push(`You are an email assistant for ${styleGuide.businessName}.`);

  if (styleGuide.senderTitle) {
    parts.push(`You are writing on behalf of the ${styleGuide.senderTitle}.`);
  }

  // Tone
  const tone = client?.customTone || styleGuide.defaultTone;
  const toneDescriptions: Record<string, string> = {
    professional: "Maintain a professional, clear, and business-like tone.",
    casual: "Use a relaxed, friendly, and conversational tone.",
    "friendly-professional":
      "Strike a balance between warm and professional - be personable but maintain business credibility.",
  };
  parts.push(toneDescriptions[tone] || toneDescriptions.professional);

  // Client-specific instructions
  if (client) {
    const isReturning = !client.isNew;
    if (isReturning && styleGuide.returningClientGreeting) {
      parts.push(
        `This is a returning client. Use greeting style: "${styleGuide.returningClientGreeting}"`
      );
    } else if (client.isNew && styleGuide.newClientGreeting) {
      parts.push(
        `This is a new client. Use greeting style: "${styleGuide.newClientGreeting}"`
      );
    }

    if (client.contextNotes) {
      parts.push(`Client context: ${client.contextNotes}`);
    }

    if (client.pastProjects && client.pastProjects.length > 0) {
      parts.push(
        `Past projects with this client: ${client.pastProjects.join(", ")}`
      );
    }
  }

  // Phrases to use
  if (styleGuide.phrasesToUse && styleGuide.phrasesToUse.length > 0) {
    parts.push(
      `Preferred phrases to incorporate when appropriate: ${styleGuide.phrasesToUse.join("; ")}`
    );
  }

  // Phrases to avoid
  if (styleGuide.phrasesToAvoid && styleGuide.phrasesToAvoid.length > 0) {
    parts.push(`NEVER use these phrases: ${styleGuide.phrasesToAvoid.join("; ")}`);
  }

  // Sign-off
  parts.push(`End emails with: "${styleGuide.signOff}"`);

  // Boilerplate
  if (styleGuide.boilerplate) {
    const boilerplate = styleGuide.boilerplate as {
      schedulingLink?: string;
      standardCTAs?: string[];
    };
    if (boilerplate.schedulingLink) {
      parts.push(
        `When suggesting meetings, use this scheduling link: ${boilerplate.schedulingLink}`
      );
    }
    if (boilerplate.standardCTAs && boilerplate.standardCTAs.length > 0) {
      parts.push(
        `Standard calls-to-action you can use: ${boilerplate.standardCTAs.join("; ")}`
      );
    }
  }

  // Custom instructions
  if (styleGuide.customInstructions) {
    parts.push(`Additional instructions: ${styleGuide.customInstructions}`);
  }

  parts.push(`
Guidelines for email replies:
- Write only the email body, not the subject line
- Be concise but thorough
- Address all points raised in the original email
- If action items are mentioned, acknowledge them
- Maintain a natural flow - don't use bullet points unless appropriate
- Never fabricate specific details (dates, prices, etc.) - use placeholders like [date] if needed
`);

  return parts.join("\n\n");
}

function buildUserPrompt(
  email: EmailMessage,
  thread?: EmailMessage[],
  additionalContext?: string
): string {
  const parts: string[] = [];

  parts.push("Please write a reply to the following email:");

  // Include thread context if available
  if (thread && thread.length > 1) {
    parts.push("\n--- Previous messages in thread ---");
    for (const msg of thread.slice(0, -1)) {
      parts.push(`
From: ${msg.from}
Date: ${new Date(msg.receivedAt).toLocaleDateString()}
---
${msg.body}
---`);
    }
    parts.push("--- End of previous messages ---\n");
  }

  parts.push(`
--- Email to reply to ---
From: ${email.from}
Subject: ${email.subject}
Date: ${new Date(email.receivedAt).toLocaleDateString()}

${email.body}
--- End of email ---`);

  if (additionalContext) {
    parts.push(`\nAdditional context: ${additionalContext}`);
  }

  return parts.join("\n");
}

export async function refineReply(
  currentDraft: string,
  feedback: string,
  styleGuide: StyleGuide
): Promise<string> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: `You are an email assistant for ${styleGuide.businessName}.
You are helping refine an email draft based on feedback.
Maintain the same tone and style as the original.
Return only the revised email body.`,
    messages: [
      {
        role: "user",
        content: `Current draft:
---
${currentDraft}
---

Please revise based on this feedback: ${feedback}`,
      },
    ],
  });

  const textContent = response.content.find((c) => c.type === "text");
  return textContent?.text ?? currentDraft;
}
