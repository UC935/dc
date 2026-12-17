import type { Metadata } from "next";
import { MemberPage } from "@/components/features/members/member-page";
import { requireRoles } from "@/lib/auth";

export const metadata: Metadata = { title: "Pelajar", description: "Kelola data pelajar bimbingan belajar." };

export default async function StudentsPage() {
  await requireRoles(["admin"]);
  return <MemberPage kind="students" />;
}
