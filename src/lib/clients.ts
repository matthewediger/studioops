import { db, clients } from "./db";
import { eq, and, like } from "drizzle-orm";
import { randomUUID } from "crypto";
import type { Client, NewClient } from "./db/schema";

export async function getClients(workspaceId: string) {
  return db
    .select()
    .from(clients)
    .where(eq(clients.workspaceId, workspaceId))
    .all();
}

export async function getClientByEmail(workspaceId: string, email: string) {
  // Extract just the email address if it includes name
  const emailMatch = email.match(/<([^>]+)>/) || [null, email];
  const cleanEmail = emailMatch[1] || email;

  const results = await db
    .select()
    .from(clients)
    .where(
      and(
        eq(clients.workspaceId, workspaceId),
        eq(clients.email, cleanEmail.toLowerCase())
      )
    )
    .limit(1);

  return results[0] ?? null;
}

export async function findClientByEmailDomain(workspaceId: string, email: string) {
  // Extract domain from email
  const emailMatch = email.match(/<([^>]+)>/) || [null, email];
  const cleanEmail = emailMatch[1] || email;
  const domain = cleanEmail.split("@")[1];

  if (!domain) return null;

  const results = await db
    .select()
    .from(clients)
    .where(
      and(
        eq(clients.workspaceId, workspaceId),
        like(clients.email, `%@${domain}`)
      )
    )
    .limit(1);

  return results[0] ?? null;
}

export async function createClient(data: Omit<NewClient, "id" | "createdAt" | "updatedAt">) {
  const id = randomUUID();
  await db.insert(clients).values({
    ...data,
    id,
    email: data.email.toLowerCase(),
  });

  return db
    .select()
    .from(clients)
    .where(eq(clients.id, id))
    .limit(1)
    .then((r) => r[0]);
}

export async function updateClient(
  id: string,
  data: Partial<Omit<Client, "id" | "workspaceId" | "createdAt">>
) {
  await db
    .update(clients)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(clients.id, id));

  return db
    .select()
    .from(clients)
    .where(eq(clients.id, id))
    .limit(1)
    .then((r) => r[0]);
}

export async function deleteClient(id: string) {
  await db.delete(clients).where(eq(clients.id, id));
}

export async function markClientAsReturning(id: string) {
  return updateClient(id, { isNew: false });
}
