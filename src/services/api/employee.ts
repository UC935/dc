import { createClient } from "@/lib/supabase/client";
import type { Employee } from "@/types";

export type EmployeeInput = Omit<Employee, "id" | "created_at">;

export async function getEmployees() {
  const { data, error } = await createClient().from("employees").select("*").order("nama");
  if (error) throw error;
  return data;
}

export async function createEmployee(input: EmployeeInput) {
  const { data, error } = await createClient().from("employees").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function updateEmployee(id: string, input: Partial<EmployeeInput>) {
  const { data, error } = await createClient().from("employees").update(input).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteEmployee(id: string) {
  const { error } = await createClient().from("employees").delete().eq("id", id);
  if (error) throw error;
}
