import { NextRequest, NextResponse } from "next/server";
import { generateReply, refineReply } from "@/lib/claude";
import { getWorkspaceBySlug, getWorkspaceStyleGuide } from "@/lib/workspace";
import { getClientByEmail, findClientByEmailDomain } from "@/lib/clients";
import { getThread } from "@/lib/gmail";
import type { EmailMessage } from "@/lib/gmail";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    workspace: workspaceSlug,
    email,
    includeThread,
    additionalContext,
    refine,
    currentDraft,
    feedback,
  } = body as {
    workspace: string;
    email: EmailMessage;
    includeThread?: boolean;
    additionalContext?: string;
    refine?: boolean;
    currentDraft?: string;
    feedback?: string;
  };

  if (!workspaceSlug || !email) {
    return NextResponse.json(
      { error: "Workspace and email are required" },
      { status: 400 }
    );
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const styleGuide = await getWorkspaceStyleGuide(workspace.id);
  if (!styleGuide) {
    return NextResponse.json(
      { error: "Style guide not found. Please configure workspace settings." },
      { status: 404 }
    );
  }

  try {
    // If this is a refinement request
    if (refine && currentDraft && feedback) {
      const refined = await refineReply(currentDraft, feedback, styleGuide);
      return NextResponse.json({ reply: refined });
    }

    // Find client by email
    let client = await getClientByEmail(workspace.id, email.from);
    if (!client) {
      // Try to find by domain
      const domainClient = await findClientByEmailDomain(workspace.id, email.from);
      if (domainClient) {
        client = domainClient;
      }
    }

    // Get thread if requested
    let thread: EmailMessage[] | undefined;
    if (includeThread && email.threadId) {
      thread = await getThread(workspace.id, email.threadId);
    }

    const reply = await generateReply({
      email,
      thread,
      styleGuide,
      client,
      additionalContext,
    });

    return NextResponse.json({ reply, clientMatch: client?.name || null });
  } catch (error) {
    console.error("Error generating reply:", error);
    return NextResponse.json(
      { error: "Failed to generate reply" },
      { status: 500 }
    );
  }
}
