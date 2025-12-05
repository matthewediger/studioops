"use client";

import { useRouter, usePathname } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2 } from "lucide-react";

interface Workspace {
  id: string;
  name: string;
  slug: string;
}

interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  currentSlug: string;
}

export function WorkspaceSwitcher({
  workspaces,
  currentSlug,
}: WorkspaceSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (newSlug: string) => {
    // Replace current workspace slug with new one in path
    const pathParts = pathname.split("/");
    if (pathParts[1] && workspaces.some((w) => w.slug === pathParts[1])) {
      pathParts[1] = newSlug;
      router.push(pathParts.join("/"));
    } else {
      router.push(`/${newSlug}/dashboard`);
    }
  };

  const currentWorkspace = workspaces.find((w) => w.slug === currentSlug);

  return (
    <Select value={currentSlug} onValueChange={handleChange}>
      <SelectTrigger className="w-[200px] border-none bg-transparent hover:bg-muted/50">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Select workspace">
            {currentWorkspace?.name || "Select workspace"}
          </SelectValue>
        </div>
      </SelectTrigger>
      <SelectContent>
        {workspaces.map((workspace) => (
          <SelectItem key={workspace.id} value={workspace.slug}>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              {workspace.name}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
