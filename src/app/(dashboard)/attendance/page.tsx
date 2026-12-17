import type { Metadata } from "next";
import { AttendancePage } from "@/components/features/attendance/attendance-page";
import { requireRoles } from "@/lib/auth";

export const metadata: Metadata = { title: "Input absensi", description: "Catat kehadiran anggota dengan kartu RFID." };

export default async function AttendanceRoute() {
  await requireRoles(["admin", "employee"]);
  return <AttendancePage />;
}
