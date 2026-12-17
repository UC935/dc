import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Displays a labeled metric and an optional contextual note. */
export function StatCard({ title, value, note, icon: Icon, className }: { title: string; value: string | number; note: string; icon: LucideIcon; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-zinc-800 bg-zinc-900/70 p-5", className)}>
      <div className="flex items-start justify-between">
        <span className="text-sm text-zinc-400">{title}</span>
        <span className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400"><Icon className="size-4" /></span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <span className="text-3xl font-semibold tracking-tight text-zinc-50">{value}</span>
        <span className="flex items-center gap-1 text-xs text-zinc-500"><ArrowUpRight className="size-3" />{note}</span>
      </div>
    </div>
  );
}
