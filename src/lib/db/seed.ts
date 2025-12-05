import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { join } from "path";
import { workspaces, styleGuides } from "./schema";
import { randomUUID } from "crypto";

const dbPath = join(process.cwd(), "studioops.db");
const sqlite = new Database(dbPath);
const db = drizzle(sqlite);

async function seed() {
  console.log("Seeding database...");

  // Create default workspaces
  const wonderjarId = randomUUID();
  const mediaworksId = randomUUID();

  await db.insert(workspaces).values([
    {
      id: wonderjarId,
      name: "WonderJar Creative",
      slug: "wonderjar",
    },
    {
      id: mediaworksId,
      name: "MediaWorks",
      slug: "mediaworks",
    },
  ]);

  // Create default style guides
  await db.insert(styleGuides).values([
    {
      id: randomUUID(),
      workspaceId: wonderjarId,
      businessName: "WonderJar Creative",
      senderTitle: "Creative Director",
      defaultTone: "friendly-professional",
      signOff: "Warmly",
      phrasesToUse: [
        "I'd love to explore this further",
        "Let's bring your vision to life",
        "I'm excited about the possibilities",
      ],
      phrasesToAvoid: [
        "per my last email",
        "as previously stated",
        "please advise",
      ],
      newClientGreeting:
        "Thank you so much for reaching out! I'm thrilled to hear about your project.",
      returningClientGreeting:
        "It's always a pleasure to hear from you! I hope you've been well.",
      boilerplate: {
        schedulingLink: "https://calendly.com/wonderjar",
        standardCTAs: [
          "Book a free consultation call",
          "View our portfolio",
          "Download our pricing guide",
        ],
      },
      customInstructions:
        "Keep responses warm but professional. Emphasize creativity and collaboration. Always express genuine enthusiasm for creative projects.",
    },
    {
      id: randomUUID(),
      workspaceId: mediaworksId,
      businessName: "MediaWorks",
      senderTitle: "Project Manager",
      defaultTone: "professional",
      signOff: "Best regards",
      phrasesToUse: [
        "I'll follow up with you",
        "Let me know if you have any questions",
        "Happy to discuss further",
      ],
      phrasesToAvoid: [
        "ASAP",
        "no worries",
        "just checking in",
      ],
      newClientGreeting:
        "Thank you for contacting MediaWorks. We appreciate your interest in our services.",
      returningClientGreeting:
        "Thank you for getting back in touch. It's great to hear from you again.",
      boilerplate: {
        schedulingLink: "https://calendly.com/mediaworks",
        standardCTAs: [
          "Schedule a project kickoff call",
          "Review our case studies",
          "Request a custom quote",
        ],
      },
      customInstructions:
        "Maintain a professional and efficient tone. Focus on clarity and actionable next steps. Be helpful but concise.",
    },
  ]);

  console.log("Database seeded successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Error seeding database:", err);
  process.exit(1);
});
