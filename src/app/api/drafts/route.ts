import { NextRequest, NextResponse } from "next/server";
import { createDraft } from "@/lib/gmail";
import { getWorkspaceBySlug } from "@/lib/workspace";
import { db, drafts } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

// Create a draft
export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    workspace: workspaceSlug,
    emailId,
    threadId,
    to,
    cc,
    subject,
    content,
    inReplyTo,
    references,
    pushToGmail,
  } = body as {
    workspace: string;
    emailId: string;
    threadId: string;
    to: string;
    cc?: string;
    subject: string;
    content: string;
    inReplyTo?: string;
    references?: string;
    pushToGmail?: boolean;
  };

  if (!workspaceSlug || !emailId || !content) {
    return NextResponse.json(
      { error: "Workspace, email ID, and content are required" },
      { status: 400 }
    );
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  try {
    // Save draft locally
    const draftId = randomUUID();
    await db.insert(drafts).values({
      id: draftId,
      workspaceId: workspace.id,
      emailId,
      threadId,
      content,
      status: "draft",
    });

    let gmailDraftId: string | undefined;

    // Push to Gmail if requested
    if (pushToGmail) {
      const gmailDraft = await createDraft(workspace.id, {
        to,
        cc,
        subject: subject.startsWith("Re:") ? subject : `Re: ${subject}`,
        body: content,
        threadId,
        inReplyTo,
        references,
      });

      gmailDraftId = gmailDraft.id || undefined;

      // Update local draft with Gmail ID
      await db
        .update(drafts)
        .set({ gmailDraftId })
        .where(eq(drafts.id, draftId));
    }

    return NextResponse.json({
      draftId,
      gmailDraftId,
      success: true,
    });
  } catch (error) {
    console.error("Error creating draft:", error);
    return NextResponse.json(
      { error: "Failed to create draft" },
      { status: 500 }
    );
  }
}

// Get drafts for a workspace
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const workspaceSlug = searchParams.get("workspace");

  if (!workspaceSlug) {
    return NextResponse.json(
      { error: "Workspace slug is required" },
      { status: 400 }
    );
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const workspaceDrafts = await db
    .select()
    .from(drafts)
    .where(
      and(eq(drafts.workspaceId, workspace.id), eq(drafts.status, "draft"))
    )
    .all();

  return NextResponse.json({ drafts: workspaceDrafts });
}
