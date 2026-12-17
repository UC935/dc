import { createClient } from "@/lib/supabase/client";
import type { Attendance, AttendanceStatus } from "@/types";

export async function getAttendanceReport(filters: { from: string | null; to: string | null; status: AttendanceStatus | null; jenjang: string | null }) {
  const { data, error } = await createClient().rpc("attendance_report", {
    p_from: filters.from,
    p_to: filters.to,
    p_status: filters.status,
    p_jenjang: filters.jenjang,
  });
  if (error) throw error;
  return data;
}

export async function getAttendance() {
  const { data, error } = await createClient().from("attendance").select("*").order("waktu", { ascending: false }).limit(200);
  if (error) throw error;
  return data;
}

export async function getTodayAttendance() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const { data, error } = await createClient()
    .from("attendance")
    .select("*")
    .gte("waktu", start.toISOString())
    .order("waktu", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createAttendance(input: Pick<Attendance, "rfid_uid" | "owner_id" | "owner_type"> & { status?: AttendanceStatus }) {
  const { data, error } = await createClient()
    .from("attendance")
    .insert({ ...input, status: input.status ?? "hadir", waktu: new Date().toISOString() })
    .select()
    .single();
  if (error) throw error;
  return data;
}
