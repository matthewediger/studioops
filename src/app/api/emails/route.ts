import { NextRequest, NextResponse } from "next/server";
import { fetchEmails, getThread } from "@/lib/gmail";
import { getWorkspaceBySlug } from "@/lib/workspace";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const workspaceSlug = searchParams.get("workspace");
  const query = searchParams.get("query") || "is:unread";
  const maxResults = parseInt(searchParams.get("maxResults") || "20");
  const threadId = searchParams.get("threadId");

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
    if (threadId) {
      const thread = await getThread(workspace.id, threadId);
      return NextResponse.json({ thread });
    }

    const emails = await fetchEmails(workspace.id, { query, maxResults });
    return NextResponse.json({ emails });
  } catch (error) {
    console.error("Error fetching emails:", error);
    return NextResponse.json(
      { error: "Failed to fetch emails. Make sure Gmail is connected." },
      { status: 500 }
    );
  }
}
