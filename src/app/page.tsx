import { redirect } from "next/navigation";
import { getWorkspaces, getActiveWorkspaceSlug } from "@/lib/workspace";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const workspaces = await getWorkspaces();
  const activeWorkspaceSlug = await getActiveWorkspaceSlug();

  // If there's an active workspace and no error, redirect to it
  if (activeWorkspaceSlug && !error) {
    const workspace = workspaces.find((w) => w.slug === activeWorkspaceSlug);
    if (workspace) {
      redirect(`/${workspace.slug}/dashboard`);
    }
  }

  // If there's only one workspace, redirect to it
  if (workspaces.length === 1 && !error) {
    redirect(`/${workspaces[0].slug}/dashboard`);
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">StudioOps</h1>
          <p className="text-muted-foreground">
            Manage client communications across your workspaces
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {decodeURIComponent(error.replace(/\+/g, " "))}
          </div>
        )}

        {workspaces.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                No workspaces found. Run the database seed to create default workspaces.
              </p>
              <code className="text-sm bg-muted px-3 py-2 rounded">
                npm run db:seed
              </code>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-medium">Select a workspace</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {workspaces.map((workspace) => (
                <Card
                  key={workspace.id}
                  className="hover:border-primary/50 transition-colors"
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{workspace.name}</CardTitle>
                        <CardDescription>/{workspace.slug}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button asChild className="w-full">
                      <Link href={`/${workspace.slug}/dashboard`}>
                        Open Workspace
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
