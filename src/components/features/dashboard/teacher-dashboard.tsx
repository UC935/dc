"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarDays, UsersRound } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";

export function TeacherDashboard({ profile }: { profile: Profile }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["teacher-dashboard", profile.id],
    queryFn: async () => {
      const supabase = createClient();
      const { data: teacher, error: teacherError } = await supabase.from("teachers").select("*").eq("profile_id", profile.id).maybeSingle();
      if (teacherError) throw teacherError;
      if (!teacher) return { teacher: null, schedules: [] };
      const { data: schedules, error } = await supabase.from("schedules").select("*").eq("teacher_id", teacher.id).order("hari");
      if (error) throw error;
      return { teacher, schedules };
    },
  });
  return (
    <>
      <PageHeader title={`Halo, ${profile.nama || "Pengajar"}!`} description="Ringkasan jadwal mengajar dan aktivitas kelas Anda." />
      {error && <div role="alert" className="mb-5 text-sm text-rose-300">{error.message}</div>}
      {!isLoading && !data?.teacher && <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">Akun Anda belum dihubungkan ke data pengajar. Minta administrator mengisi profile_id.</div>}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Mata pelajaran" value={data?.teacher?.mata_pelajaran ?? "—"} note="bidang ajar" icon={BookOpen} />
        <StatCard title="Jadwal mengajar" value={isLoading ? "—" : data?.schedules.length ?? 0} note="kelas terdaftar" icon={CalendarDays} />
        <StatCard title="Ringkasan absensi" value="Laporan" note="lihat data kelas" icon={UsersRound} />
      </div>
      <section className="mt-7 rounded-xl border border-zinc-800 bg-zinc-900/40">
        <h2 className="border-b border-zinc-800 px-5 py-4 font-medium text-zinc-100">Jadwal mengajar saya</h2>
        {data?.schedules.length ? <div className="divide-y divide-zinc-800">{data.schedules.map((schedule) => <div key={schedule.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div><p className="text-sm font-medium text-zinc-200">{schedule.mata_pelajaran}</p><p className="mt-1 text-xs text-zinc-500">{schedule.hari} · {schedule.ruang} · Jenjang {schedule.jenjang}</p></div><Badge>{schedule.jam_mulai.slice(0, 5)}–{schedule.jam_selesai.slice(0, 5)}</Badge></div>)}</div> : <EmptyState title="Belum ada jadwal" description="Jadwal mengajar yang ditetapkan administrator akan muncul di sini." />}
      </section>
    </>
  );
}
