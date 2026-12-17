"use client";

import { UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ROLE_LABELS } from "@/lib/constants";
import type { Profile } from "@/types";

export function UserMenu({ profile }: { profile: Profile }) {
  const router = useRouter();
  async function handleLogout() {
    const { error } = await createClient().auth.signOut();
    if (error) throw error;
    router.replace("/login");
    router.refresh();
  }
  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-medium text-zinc-200">{profile.nama || profile.email}</p>
        <p className="text-xs text-zinc-500">{ROLE_LABELS[profile.role]}</p>
      </div>
      <button onClick={handleLogout} title="Keluar" className="flex size-9 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400" aria-label="Keluar">
        <UserRound className="size-4" />
      </button>
    </div>
  );
}
