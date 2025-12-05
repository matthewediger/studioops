import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { getWorkspaces, getWorkspaceBySlug } from "@/lib/workspace";

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspace: string }>;
}) {
  const { workspace: workspaceSlug } = await params;

  const [workspaces, currentWorkspace] = await Promise.all([
    getWorkspaces(),
    getWorkspaceBySlug(workspaceSlug),
  ]);

  if (!currentWorkspace) {
    notFound();
  }

  // Active workspace cookie is set by middleware

  return (
    <div className="min-h-screen bg-background">
      <Header workspaces={workspaces} currentSlug={workspaceSlug} />
      <main className="container mx-auto py-6 px-4">{children}</main>
    </div>
  );
}
