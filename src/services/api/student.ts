import { createClient } from "@/lib/supabase/client";
import type { Student } from "@/types";

export type StudentInput = Omit<Student, "id" | "created_at">;

export async function getStudents() {
  const { data, error } = await createClient().from("students").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createStudent(input: StudentInput) {
  const { data, error } = await createClient().from("students").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function updateStudent(id: string, input: Partial<StudentInput>) {
  const { data, error } = await createClient().from("students").update(input).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteStudent(id: string) {
  const { error } = await createClient().from("students").delete().eq("id", id);
  if (error) throw error;
}
