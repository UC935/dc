import type { Metadata } from "next";
import { MemberPage } from "@/components/features/members/member-page";
import { requireRoles } from "@/lib/auth";

export const metadata: Metadata = { title: "Karyawan", description: "Kelola data karyawan bimbingan belajar." };

export default async function EmployeesPage() {
  await requireRoles(["admin"]);
  return <MemberPage kind="employees" />;
}
