import { createClient } from "@/lib/supabase/client";
import type { Schedule } from "@/types";

export type ScheduleInput = Omit<Schedule, "id" | "created_at" | "teacher">;

export async function getSchedules() {
  const { data, error } = await createClient()
    .from("schedules")
    .select("*, teacher:teachers(nama)")
    .order("hari")
    .order("jam_mulai");
  if (error) throw error;
  return data;
}

export async function createSchedule(input: ScheduleInput) {
  const { data, error } = await createClient().from("schedules").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function updateSchedule(id: string, input: Partial<ScheduleInput>) {
  const { data, error } = await createClient().from("schedules").update(input).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteSchedule(id: string) {
  const { error } = await createClient().from("schedules").delete().eq("id", id);
  if (error) throw error;
}
