import type { Metadata } from "next";
import { SchedulePage } from "@/components/features/schedule/schedule-page";
import { requireRoles } from "@/lib/auth";

export const metadata: Metadata = { title: "Jadwal kelas", description: "Lihat dan kelola jadwal kelas bimbingan belajar." };

export default async function ScheduleRoute() {
  await requireRoles(["admin", "student", "teacher", "employee"]);
  return <SchedulePage />;
}
