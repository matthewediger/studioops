import { NextRequest, NextResponse } from "next/server";
import { getWorkspaceBySlug } from "@/lib/workspace";
import { db, styleGuides } from "@/lib/db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    workspace: workspaceSlug,
    businessName,
    senderTitle,
    defaultTone,
    signOff,
    phrasesToUse,
    phrasesToAvoid,
    newClientGreeting,
    returningClientGreeting,
    schedulingLink,
    standardCTAs,
    customInstructions,
  } = body;

  if (!workspaceSlug || !businessName) {
    return NextResponse.json(
      { error: "Workspace and business name are required" },
      { status: 400 }
    );
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const styleGuideData = {
    businessName,
    senderTitle: senderTitle || null,
    defaultTone: defaultTone || "professional",
    signOff: signOff || "Best regards",
    phrasesToUse: phrasesToUse?.length ? phrasesToUse : null,
    phrasesToAvoid: phrasesToAvoid?.length ? phrasesToAvoid : null,
    newClientGreeting: newClientGreeting || null,
    returningClientGreeting: returningClientGreeting || null,
    boilerplate: {
      schedulingLink: schedulingLink || undefined,
      standardCTAs: standardCTAs?.length ? standardCTAs : undefined,
    },
    customInstructions: customInstructions || null,
    updatedAt: new Date(),
  };

  try {
    // Check if style guide exists
    const existing = await db
      .select()
      .from(styleGuides)
      .where(eq(styleGuides.workspaceId, workspace.id))
      .limit(1)
      .then((r) => r[0]);

    if (existing) {
      // Update existing
      await db
        .update(styleGuides)
        .set(styleGuideData)
        .where(eq(styleGuides.id, existing.id));
    } else {
      // Create new
      await db.insert(styleGuides).values({
        id: randomUUID(),
        workspaceId: workspace.id,
        ...styleGuideData,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving style guide:", error);
    return NextResponse.json(
      { error: "Failed to save style guide" },
      { status: 500 }
    );
  }
}
