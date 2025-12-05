import { NextResponse } from "next/server";
import { getWorkspaces } from "@/lib/workspace";

export async function GET() {
  const workspaces = await getWorkspaces();
  return NextResponse.json({ workspaces });
}
