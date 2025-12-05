import { NextRequest, NextResponse } from "next/server";
import { sendDraft } from "@/lib/gmail";
import { getWorkspaceBySlug } from "@/lib/workspace";
import { db, drafts } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { workspace: workspaceSlug } = await request.json();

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

  // Get the local draft
  const draft = await db
    .select()
    .from(drafts)
    .where(eq(drafts.id, id))
    .limit(1)
    .then((r) => r[0]);

  if (!draft) {
    return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  }

  if (!draft.gmailDraftId) {
    return NextResponse.json(
      { error: "Draft not pushed to Gmail yet" },
      { status: 400 }
    );
  }

  try {
    await sendDraft(workspace.id, draft.gmailDraftId);

    // Update draft status
    await db
      .update(drafts)
      .set({ status: "sent", updatedAt: new Date() })
      .where(eq(drafts.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error sending draft:", error);
    return NextResponse.json(
      { error: "Failed to send draft" },
      { status: 500 }
    );
  }
}
