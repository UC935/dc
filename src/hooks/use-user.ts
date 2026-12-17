"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";

/** Loads the authenticated Supabase user and their role from `profiles`. */
export function useUser() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async (): Promise<Profile | null> => {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) return null;
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (error) throw error;
      return data;
    },
    staleTime: 60_000,
  });
}
