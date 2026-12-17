import { createClient } from "@/lib/supabase/client";
import type { Teacher } from "@/types";

export type TeacherInput = Omit<Teacher, "id" | "created_at">;

export async function getTeachers() {
  const { data, error } = await createClient().from("teachers").select("*").order("nama");
  if (error) throw error;
  return data;
}

export async function createTeacher(input: TeacherInput) {
  const { data, error } = await createClient().from("teachers").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function updateTeacher(id: string, input: Partial<TeacherInput>) {
  const { data, error } = await createClient().from("teachers").update(input).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteTeacher(id: string) {
  const { error } = await createClient().from("teachers").delete().eq("id", id);
  if (error) throw error;
}
