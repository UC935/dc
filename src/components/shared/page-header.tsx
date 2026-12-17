import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Consistent page title, description, and optional primary actions. */
export function PageHeader({ title, description, action, className }: { title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-zinc-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}
