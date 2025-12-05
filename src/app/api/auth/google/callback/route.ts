import { NextRequest, NextResponse } from "next/server";
import { handleOAuthCallback } from "@/lib/gmail";
import { getWorkspaceById } from "@/lib/workspace";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const workspaceId = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(
        `/?error=${encodeURIComponent(error)}`,
        process.env.NEXT_PUBLIC_APP_URL
      )
    );
  }

  if (!code || !workspaceId) {
    return NextResponse.redirect(
      new URL(
        "/?error=Missing+code+or+workspace",
        process.env.NEXT_PUBLIC_APP_URL
      )
    );
  }

  try {
    const workspace = await getWorkspaceById(workspaceId);
    if (!workspace) {
      return NextResponse.redirect(
        new URL(
          "/?error=Workspace+not+found",
          process.env.NEXT_PUBLIC_APP_URL
        )
      );
    }

    await handleOAuthCallback(code, workspaceId);

    return NextResponse.redirect(
      new URL(
        `/${workspace.slug}/settings?success=gmail_connected`,
        process.env.NEXT_PUBLIC_APP_URL
      )
    );
  } catch (error) {
    console.error("OAuth callback error:", error);
    return NextResponse.redirect(
      new URL(
        "/?error=OAuth+failed",
        process.env.NEXT_PUBLIC_APP_URL
      )
    );
  }
}
