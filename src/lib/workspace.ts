import { db, workspaces, styleGuides, gmailTokens } from "./db";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";

const WORKSPACE_COOKIE = "studioops-workspace";

export async function getWorkspaces() {
  return db.select().from(workspaces).all();
}

export async function getWorkspaceBySlug(slug: string) {
  const results = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.slug, slug))
    .limit(1);
  return results[0] ?? null;
}

export async function getWorkspaceById(id: string) {
  const results = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, id))
    .limit(1);
  return results[0] ?? null;
}

export async function getActiveWorkspaceSlug(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(WORKSPACE_COOKIE)?.value ?? null;
}

export async function setActiveWorkspace(slug: string) {
  const cookieStore = await cookies();
  cookieStore.set(WORKSPACE_COOKIE, slug, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: "/",
  });
}

export async function getWorkspaceStyleGuide(workspaceId: string) {
  const results = await db
    .select()
    .from(styleGuides)
    .where(eq(styleGuides.workspaceId, workspaceId))
    .limit(1);
  return results[0] ?? null;
}

export async function getWorkspaceGmailToken(workspaceId: string) {
  const results = await db
    .select()
    .from(gmailTokens)
    .where(eq(gmailTokens.workspaceId, workspaceId))
    .limit(1);
  return results[0] ?? null;
}

export async function hasGmailConnection(workspaceId: string) {
  const token = await getWorkspaceGmailToken(workspaceId);
  return token !== null;
}

export async function getWorkspaceWithDetails(slug: string) {
  const workspace = await getWorkspaceBySlug(slug);
  if (!workspace) return null;

  const [styleGuide, gmailToken] = await Promise.all([
    getWorkspaceStyleGuide(workspace.id),
    getWorkspaceGmailToken(workspace.id),
  ]);

  return {
    ...workspace,
    styleGuide,
    hasGmailConnection: gmailToken !== null,
    gmailEmail: gmailToken?.email ?? null,
  };
}
