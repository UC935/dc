import type { Metadata } from "next";
import { MemberPage } from "@/components/features/members/member-page";
import { requireRoles } from "@/lib/auth";

export const metadata: Metadata = { title: "Pengajar", description: "Kelola data pengajar bimbingan belajar." };

export default async function TeachersPage() {
  await requireRoles(["admin"]);
  return <MemberPage kind="teachers" />;
}
