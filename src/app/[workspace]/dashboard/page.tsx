import { getWorkspaceWithDetails } from "@/lib/workspace";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Mail, Users, Settings, CheckCircle2, AlertCircle } from "lucide-react";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ workspace: string }>;
}) {
  const { workspace: workspaceSlug } = await params;
  const workspace = await getWorkspaceWithDetails(workspaceSlug);

  if (!workspace) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{workspace.name}</h1>
        <p className="text-muted-foreground">
          Manage your client communications and workflows
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Gmail Connection Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gmail</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {workspace.hasGmailConnection ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">Connected</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {workspace.gmailEmail}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">Not connected</span>
                </div>
                <Button size="sm" asChild>
                  <Link href={`/api/auth/google?workspace=${workspaceSlug}`}>
                    Connect Gmail
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Style Guide Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Style Guide</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {workspace.styleGuide ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">Configured</span>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">{workspace.styleGuide.defaultTone}</Badge>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">Not configured</span>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/${workspaceSlug}/settings`}>
                    Configure
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              size="sm"
              className="w-full justify-start"
              variant="outline"
              asChild
              disabled={!workspace.hasGmailConnection}
            >
              <Link href={`/${workspaceSlug}/emails`}>
                <Mail className="mr-2 h-4 w-4" />
                View Emails
              </Link>
            </Button>
            <Button
              size="sm"
              className="w-full justify-start"
              variant="outline"
              asChild
            >
              <Link href={`/${workspaceSlug}/clients`}>
                <Users className="mr-2 h-4 w-4" />
                Manage Clients
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Getting Started */}
      {(!workspace.hasGmailConnection || !workspace.styleGuide) && (
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Complete these steps to start using StudioOps
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    workspace.hasGmailConnection
                      ? "bg-green-100 text-green-600"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {workspace.hasGmailConnection ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    "1"
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">Connect Gmail</p>
                  <p className="text-sm text-muted-foreground">
                    Link your Gmail account to fetch and reply to emails
                  </p>
                </div>
                {!workspace.hasGmailConnection && (
                  <Button size="sm" asChild>
                    <Link href={`/api/auth/google?workspace=${workspaceSlug}`}>
                      Connect
                    </Link>
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    workspace.styleGuide
                      ? "bg-green-100 text-green-600"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {workspace.styleGuide ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    "2"
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">Configure Style Guide</p>
                  <p className="text-sm text-muted-foreground">
                    Set your tone, phrases, and preferences for AI-generated replies
                  </p>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/${workspaceSlug}/settings`}>
                    {workspace.styleGuide ? "Edit" : "Configure"}
                  </Link>
                </Button>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  3
                </div>
                <div className="flex-1">
                  <p className="font-medium">Add Clients</p>
                  <p className="text-sm text-muted-foreground">
                    Add clients for personalized communication context
                  </p>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/${workspaceSlug}/clients`}>Add Clients</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
