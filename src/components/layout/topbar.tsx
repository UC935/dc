"use client";

import { Bell, Search } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Input } from "@/components/ui/input";
import { Sidebar } from "@/components/layout/sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import type { Profile } from "@/types";

export function Topbar({ profile }: { profile: Profile }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/85 px-4 backdrop-blur-xl sm:px-7">
      <div className="flex items-center gap-3 md:hidden">
        <Sidebar profile={profile} />
        <span className="text-sm font-semibold text-zinc-100">ruangbelajar</span>
      </div>
      <div className="relative hidden w-full max-w-sm md:block">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-600" />
        <Input className="h-9 border-transparent bg-zinc-900 pl-9" placeholder="Cari menu atau data..." />
      </div>
      <div className="ml-auto flex items-center gap-1">
        <button className="relative flex size-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100" aria-label="Notifikasi"><Bell className="size-4" /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-emerald-400" /></button>
        <ThemeToggle />
        <div className="mx-2 h-6 w-px bg-zinc-800" />
        <UserMenu profile={profile} />
      </div>
    </header>
  );
}
