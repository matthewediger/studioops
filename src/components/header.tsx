"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WorkspaceSwitcher } from "./workspace-switcher";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Mail, Users, Settings, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

interface Workspace {
  id: string;
  name: string;
  slug: string;
}

interface HeaderProps {
  workspaces: Workspace[];
  currentSlug: string;
}

export function Header({ workspaces, currentSlug }: HeaderProps) {
  const pathname = usePathname();

  const navItems = [
    {
      href: `/${currentSlug}/dashboard`,
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: `/${currentSlug}/emails`,
      label: "Emails",
      icon: Mail,
    },
    {
      href: `/${currentSlug}/clients`,
      label: "Clients",
      icon: Users,
    },
    {
      href: `/${currentSlug}/settings`,
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="text-lg">StudioOps</span>
          </Link>
          <Separator orientation="vertical" className="h-6" />
          <WorkspaceSwitcher
            workspaces={workspaces}
            currentSlug={currentSlug}
          />
        </div>

        <nav className="ml-auto flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Button
                key={item.href}
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                asChild
              >
                <Link
                  href={item.href}
                  className={cn("flex items-center gap-2")}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              </Button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
