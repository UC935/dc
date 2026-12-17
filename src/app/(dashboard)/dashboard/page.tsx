import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/features/dashboard/admin-dashboard";
import { EmployeeDashboard } from "@/components/features/dashboard/employee-dashboard";
import { StudentDashboard } from "@/components/features/dashboard/student-dashboard";
import { TeacherDashboard } from "@/components/features/dashboard/teacher-dashboard";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Dashboard", description: "Ringkasan administrasi bimbingan belajar." };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (error || !profile) redirect("/login");
  switch (profile.role) {
    case "admin": return <AdminDashboard name={profile.nama || "Administrator"} />;
    case "student": return <StudentDashboard profile={profile} />;
    case "teacher": return <TeacherDashboard profile={profile} />;
    case "employee": return <EmployeeDashboard profile={profile} />;
  }
}
