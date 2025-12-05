import { NextRequest, NextResponse } from "next/server";
import { getClients, createClient, updateClient, deleteClient } from "@/lib/clients";
import { getWorkspaceBySlug } from "@/lib/workspace";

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

  const clients = await getClients(workspace.id);
  return NextResponse.json({ clients });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { workspace: workspaceSlug, ...clientData } = body;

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
    const client = await createClient({
      ...clientData,
      workspaceId: workspace.id,
    });
    return NextResponse.json({ client });
  } catch (error) {
    console.error("Error creating client:", error);
    return NextResponse.json(
      { error: "Failed to create client" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, ...clientData } = body;

  if (!id) {
    return NextResponse.json({ error: "Client ID is required" }, { status: 400 });
  }

  try {
    const client = await updateClient(id, clientData);
    return NextResponse.json({ client });
  } catch (error) {
    console.error("Error updating client:", error);
    return NextResponse.json(
      { error: "Failed to update client" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Client ID is required" }, { status: 400 });
  }

  try {
    await deleteClient(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting client:", error);
    return NextResponse.json(
      { error: "Failed to delete client" },
      { status: 500 }
    );
  }
}
