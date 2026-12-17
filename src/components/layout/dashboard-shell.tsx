"use client";

import { useUiStore } from "@/store/use-ui-store";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import type { Profile } from "@/types";
import { cn } from "@/lib/utils";

export function DashboardShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  return (
    <div className="min-h-screen bg-zinc-950">
      <Sidebar profile={profile} />
      <div className={cn("min-h-screen transition-[padding] duration-200", collapsed ? "md:pl-[76px]" : "md:pl-64")}>
        <Topbar profile={profile} />
        <main className="mx-auto w-full max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9">{children}</main>
      </div>
    </div>
  );
}
