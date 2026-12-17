import type { Metadata } from "next";
import { AttendanceReport } from "@/components/features/attendance/attendance-report";
import { requireRoles } from "@/lib/auth";

export const metadata: Metadata = { title: "Laporan absensi", description: "Lihat dan ekspor laporan kehadiran." };

export default async function AttendanceReportRoute() {
  await requireRoles(["admin", "teacher", "employee"]);
  return <AttendanceReport />;
}
