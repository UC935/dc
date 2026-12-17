"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell, CalendarDays, ClipboardCheck } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";

export function EmployeeDashboard({ profile }: { profile: Profile }) {
  const { data } = useQuery({
    queryKey: ["employee-dashboard", profile.id],
    queryFn: async () => {
      const supabase = createClient();
      const { data: employee, error: employeeError } = await supabase.from("employees").select("*").eq("profile_id", profile.id).maybeSingle();
      if (employeeError) throw employeeError;
      const { count, error } = await supabase.from("attendance").select("id", { count: "exact", head: true }).gte("waktu", new Date(new Date().setHours(0, 0, 0, 0)).toISOString());
      if (error) throw error;
      return { employee, count: count ?? 0 };
    },
  });
  return (
    <>
      <PageHeader title={`Halo, ${profile.nama || "Karyawan"}!`} description="Pusat informasi dan administrasi operasional bimbel." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Jabatan" value={data?.employee?.jabatan ?? "Staf"} note="profil karyawan" icon={Bell} />
        <StatCard title="Absensi hari ini" value={data?.count ?? 0} note="pemindaian masuk" icon={ClipboardCheck} />
        <StatCard title="Tugas terjadwal" value="—" note="belum tersedia" icon={CalendarDays} />
      </div>
      <div className="mt-7 rounded-xl border border-zinc-800 bg-zinc-900/40"><EmptyState icon={Bell} title="Pengumuman" description="Belum ada pengumuman. Informasi penting dari administrator akan muncul di sini." /></div>
    </>
  );
}
