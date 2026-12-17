"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  BookOpen, BriefcaseBusiness, CalendarDays, ChevronDown, ClipboardCheck,
  CreditCard, FileBarChart, GraduationCap, LayoutDashboard, Menu,
  ScanLine, Settings2, UsersRound, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { getNavigationForRole } from "@/config/nav";
import { useUiStore } from "@/store/use-ui-store";
import type { NavItem, Profile } from "@/types";
import { cn } from "@/lib/utils";

const icons = {
  LayoutDashboard, UsersRound, GraduationCap, BookOpen, BriefcaseBusiness,
  CalendarDays, ClipboardCheck, ScanLine, FileBarChart, CreditCard, Settings2,
};

function Navigation({ profile, collapsed, onNavigate }: { profile: Profile; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = getNavigationForRole(profile.role);
  const [expanded, setExpanded] = useState<string[]>([]);
  function renderItem(item: NavItem) {
    const Icon = icons[item.icon as keyof typeof icons] ?? LayoutDashboard;
    const active = item.href === pathname || item.children?.some((child) => child.href === pathname);
    if (item.children) {
      const isExpanded = expanded.includes(item.label) || item.children.some((child) => child.href === pathname);
      return (
        <div key={item.label}>
          <button
            type="button"
            title={collapsed ? item.label : undefined}
            onClick={() => setExpanded((current) => isExpanded ? current.filter((value) => value !== item.label) : [...current, item.label])}
            className={cn("nav-item w-full", active && "nav-item-active", collapsed && "justify-center px-0")}
          >
            <Icon className="size-[18px] shrink-0" />
            {!collapsed && <><span className="flex-1 text-left">{item.label}</span><ChevronDown className={cn("size-4 transition-transform", isExpanded && "rotate-180")} /></>}
          </button>
          {isExpanded && !collapsed && (
            <div className="ml-4 mt-1 space-y-1 border-l border-zinc-800 pl-3">
              {item.children.map((child) => {
                const ChildIcon = icons[child.icon as keyof typeof icons] ?? LayoutDashboard;
                return (
                  <Link key={child.href} href={child.href!} onClick={onNavigate} className={cn("nav-item text-[13px]", pathname === child.href && "nav-item-active")}>
                    <ChildIcon className="size-4 shrink-0" /><span>{child.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }
    return (
      <Link key={item.href} href={item.href!} title={collapsed ? item.label : undefined} onClick={onNavigate} className={cn("nav-item", active && "nav-item-active", collapsed && "justify-center px-0")}>
        <Icon className="size-[18px] shrink-0" />{!collapsed && <span>{item.label}</span>}
      </Link>
    );
  }

  return <nav className="space-y-1">{items.map(renderItem)}</nav>;
}

export function Sidebar({ profile }: { profile: Profile }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <>
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden border-r border-zinc-800 bg-zinc-950 transition-[width] duration-200 md:flex md:flex-col", collapsed ? "w-[76px]" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b border-zinc-800 px-5", collapsed && "justify-center px-0")}>
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950"><BookOpen className="size-[18px]" /></span>
            {!collapsed && <span className="font-semibold tracking-tight text-zinc-100">ruang<span className="text-emerald-400">belajar</span></span>}
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5"><Navigation profile={profile} collapsed={collapsed} /></div>
        <button onClick={toggleSidebar} className="m-3 flex h-9 items-center justify-center gap-2 rounded-lg text-xs text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-200" aria-label="Ciutkan sidebar">
          {collapsed ? <PanelLeftOpen className="size-4" /> : <><PanelLeftClose className="size-4" /><span>Sembunyikan menu</span></>}
        </button>
      </aside>
      <div className="md:hidden">
        <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
          <DialogPrimitive.Trigger className="flex size-9 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300" aria-label="Buka menu"><Menu className="size-4" /></DialogPrimitive.Trigger>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/70" />
            <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 w-[min(18rem,85vw)] border-r border-zinc-800 bg-zinc-950 p-4 shadow-xl">
              <DialogPrimitive.Title className="mb-6 flex items-center gap-2 font-semibold text-zinc-100">
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950"><BookOpen className="size-4" /></span>ruangbelajar
              </DialogPrimitive.Title>
              <Navigation profile={profile} collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      </div>
    </>
  );
}
