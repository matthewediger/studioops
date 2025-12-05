import { getWorkspaceWithDetails } from "@/lib/workspace";
import { notFound } from "next/navigation";
import { StyleGuideForm } from "@/components/style-guide-form";
import { GmailConnectionCard } from "@/components/gmail-connection-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function SettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspace: string }>;
  searchParams: Promise<{ success?: string }>;
}) {
  const { workspace: workspaceSlug } = await params;
  const { success } = await searchParams;

  const workspace = await getWorkspaceWithDetails(workspaceSlug);

  if (!workspace) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure workspace connections and style preferences
        </p>
      </div>

      {success === "gmail_connected" && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-800">
          Gmail account connected successfully!
        </div>
      )}

      <Tabs defaultValue="connections" className="space-y-6">
        <TabsList>
          <TabsTrigger value="connections">Connections</TabsTrigger>
          <TabsTrigger value="style-guide">Style Guide</TabsTrigger>
        </TabsList>

        <TabsContent value="connections" className="space-y-6">
          <GmailConnectionCard
            workspaceSlug={workspaceSlug}
            hasConnection={workspace.hasGmailConnection}
            email={workspace.gmailEmail}
          />
        </TabsContent>

        <TabsContent value="style-guide" className="space-y-6">
          <StyleGuideForm
            workspaceSlug={workspaceSlug}
            styleGuide={workspace.styleGuide}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
