"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, BookOpen, CalendarDays, GraduationCap, UsersRound } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatTime, getErrorMessage } from "@/lib/utils";
import type { Attendance } from "@/types";

export function AdminDashboard({ name }: { name: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const supabase = createClient();
      const [students, teachers, employees, schedules, attendance] = await Promise.all([
        supabase.from("students").select("id", { count: "exact", head: true }),
        supabase.from("teachers").select("id", { count: "exact", head: true }),
        supabase.from("employees").select("id", { count: "exact", head: true }),
        supabase.from("schedules").select("id", { count: "exact", head: true }),
        supabase.from("attendance").select("*").order("waktu", { ascending: false }).limit(6),
      ]);
      for (const result of [students, teachers, employees, schedules, attendance]) if (result.error) throw result.error;
      return {
        counts: [students.count ?? 0, teachers.count ?? 0, employees.count ?? 0, schedules.count ?? 0],
        attendance: attendance.data as Attendance[],
      };
    },
  });

  return (
    <>
      <PageHeader title={`Selamat pagi, ${name.split(" ")[0]}`} description="Berikut ringkasan aktivitas bimbingan belajar hari ini." />
      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-300">{getErrorMessage(error)}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total pelajar" value={isLoading ? "—" : data?.counts[0] ?? 0} note="data terdaftar" icon={GraduationCap} />
        <StatCard title="Pengajar aktif" value={isLoading ? "—" : data?.counts[1] ?? 0} note="data terdaftar" icon={BookOpen} />
        <StatCard title="Karyawan" value={isLoading ? "—" : data?.counts[2] ?? 0} note="data terdaftar" icon={UsersRound} />
        <StatCard title="Jadwal kelas" value={isLoading ? "—" : data?.counts[3] ?? 0} note="kelas tersimpan" icon={CalendarDays} />
      </div>
      <div className="mt-7 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
          <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4"><div><h2 className="font-medium text-zinc-100">Absensi terbaru</h2><p className="mt-0.5 text-xs text-zinc-500">Aktivitas kartu RFID terakhir</p></div><Link href="/attendance/report" className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300">Lihat laporan <ArrowUpRight className="size-3" /></Link></div>
          {isLoading ? <DashboardTableSkeleton /> : data?.attendance.length ? (
            <div className="divide-y divide-zinc-800/80">
              {data.attendance.map((entry) => <div key={entry.id} className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-emerald-300">{entry.owner_type.slice(0, 1).toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-medium text-zinc-200">Kartu {entry.rfid_uid}</p><p className="mt-0.5 text-xs text-zinc-500">{formatDate(entry.waktu)} · {formatTime(entry.waktu)}</p></div></div><Badge>{entry.status}</Badge></div>)}
            </div>
          ) : <EmptyState title="Belum ada absensi" description="Aktivitas absensi akan muncul di sini." />}
        </section>
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="flex items-start justify-between"><div><h2 className="font-medium text-zinc-100">Ringkasan mingguan</h2><p className="mt-1 text-xs text-zinc-500">Visualisasi absensi</p></div><span className="rounded-lg bg-zinc-800 p-2 text-zinc-400"><CalendarDays className="size-4" /></span></div>
          <div className="mt-8 flex h-44 items-end justify-between gap-2">
            {[42, 68, 51, 82, 61, 93, 38].map((height, index) => <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="w-full max-w-8 rounded-t-md bg-emerald-500/70 transition-all hover:bg-emerald-400" style={{ height: `${height}%` }} /><span className="text-[10px] text-zinc-600">{["S", "S", "R", "K", "J", "S", "M"][index]}</span></div>)}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-zinc-500">Grafik ini merupakan placeholder visual. Hubungkan agregasi absensi sesuai rentang laporan yang Anda perlukan.</p>
        </section>
      </div>
    </>
  );
}

function DashboardTableSkeleton() {
  return <div className="space-y-4 p-5">{Array.from({ length: 5 }, (_, index) => <div key={index} className="h-10 animate-pulse rounded bg-zinc-800/70" />)}</div>;
}
