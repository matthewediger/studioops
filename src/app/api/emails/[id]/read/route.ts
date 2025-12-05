import { NextRequest, NextResponse } from "next/server";
import { markAsRead } from "@/lib/gmail";
import { getWorkspaceBySlug } from "@/lib/workspace";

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

  try {
    await markAsRead(workspace.id, id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking as read:", error);
    return NextResponse.json(
      { error: "Failed to mark email as read" },
      { status: 500 }
    );
  }
}
