import { createClient } from "@/lib/supabase/client";

export async function updateProfile(id: string, values: { nama: string; avatar_url: string | null }) {
  const { data, error } = await createClient().from("profiles").update(values).eq("id", id).select().single();
  if (error) throw error;
  return data;
}
