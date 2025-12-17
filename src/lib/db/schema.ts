import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// Workspaces table
export const workspaces = sqliteTable("workspaces", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Gmail OAuth tokens per workspace
export const gmailTokens = sqliteTable("gmail_tokens", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Style guides per workspace
export const styleGuides = sqliteTable("style_guides", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" })
    .unique(),
  businessName: text("business_name").notNull(),
  senderTitle: text("sender_title"),
  defaultTone: text("default_tone").notNull().default("professional"), // professional, casual, friendly-professional
  signOff: text("sign_off").notNull().default("Best regards"),
  phrasesToUse: text("phrases_to_use", { mode: "json" }).$type<string[]>(),
  phrasesToAvoid: text("phrases_to_avoid", { mode: "json" }).$type<string[]>(),
  newClientGreeting: text("new_client_greeting"),
  returningClientGreeting: text("returning_client_greeting"),
  boilerplate: text("boilerplate", { mode: "json" }).$type<{
    schedulingLink?: string;
    standardCTAs?: string[];
    [key: string]: string | string[] | undefined;
  }>(),
  customInstructions: text("custom_instructions"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Clients per workspace
export const clients = sqliteTable("clients", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  customTone: text("custom_tone"), // Override workspace tone for this client
  contextNotes: text("context_notes"),
  pastProjects: text("past_projects", { mode: "json" }).$type<string[]>(),
  tags: text("tags", { mode: "json" }).$type<string[]>(),
  isNew: integer("is_new", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Email cache for faster loading
export const emailCache = sqliteTable("email_cache", {
  id: text("id").primaryKey(), // Gmail message ID
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  threadId: text("thread_id").notNull(),
  from: text("from").notNull(),
  to: text("to").notNull(),
  cc: text("cc"),
  subject: text("subject").notNull(),
  snippet: text("snippet"),
  body: text("body"),
  receivedAt: integer("received_at", { mode: "timestamp" }).notNull(),
  isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
  labels: text("labels", { mode: "json" }).$type<string[]>(),
  cachedAt: integer("cached_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Generated drafts
export const drafts = sqliteTable("drafts", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  emailId: text("email_id").notNull(),
  threadId: text("thread_id").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("draft"), // draft, sent, discarded
  gmailDraftId: text("gmail_draft_id"), // ID after pushing to Gmail
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Types
export type Workspace = typeof workspaces.$inferSelect;
export type NewWorkspace = typeof workspaces.$inferInsert;
export type GmailToken = typeof gmailTokens.$inferSelect;
export type NewGmailToken = typeof gmailTokens.$inferInsert;
export type StyleGuide = typeof styleGuides.$inferSelect;
export type NewStyleGuide = typeof styleGuides.$inferInsert;
export type Client = typeof clients.$inferSelect;
export type NewClient = typeof clients.$inferInsert;
export type EmailCache = typeof emailCache.$inferSelect;
export type NewEmailCache = typeof emailCache.$inferInsert;
export type Draft = typeof drafts.$inferSelect;
export type NewDraft = typeof drafts.$inferInsert;
