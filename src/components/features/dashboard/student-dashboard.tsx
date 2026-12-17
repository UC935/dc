"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CreditCard, GraduationCap } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { formatTime } from "@/lib/utils";
import type { Profile } from "@/types";

export function StudentDashboard({ profile }: { profile: Profile }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["student-dashboard", profile.id],
    queryFn: async () => {
      const supabase = createClient();
      const { data: student, error: studentError } = await supabase.from("students").select("*").eq("profile_id", profile.id).maybeSingle();
      if (studentError) throw studentError;
      if (!student) return { student: null, schedules: [], attendance: [], cards: [] };
      const [schedules, attendance, cards] = await Promise.all([
        supabase.from("schedules").select("*, teacher:teachers(nama)").eq("jenjang", student.jenjang),
        supabase.from("attendance").select("*").eq("owner_id", student.id).order("waktu", { ascending: false }).limit(5),
        supabase.from("rfid_cards").select("*").eq("owner_id", student.id),
      ]);
      for (const result of [schedules, attendance, cards]) if (result.error) throw result.error;
      return { student, schedules: schedules.data ?? [], attendance: attendance.data ?? [], cards: cards.data ?? [] };
    },
  });
  return (
    <>
      <PageHeader title={`Halo, ${profile.nama || "Pelajar"}!`} description="Pantau jadwal kelas dan aktivitas belajar Anda." />
      {error && <div role="alert" className="mb-5 text-sm text-rose-300">{error.message}</div>}
      {!isLoading && !data?.student && <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">Akun Anda belum dihubungkan ke data pelajar. Minta administrator mengisi profile_id pada data anggota.</div>}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Jenjang" value={data?.student?.jenjang ?? "—"} note="profil belajar" icon={GraduationCap} />
        <StatCard title="Jadwal kelas" value={isLoading ? "—" : data?.schedules.length ?? 0} note="kelas tersedia" icon={CalendarDays} />
        <StatCard title="Kartu RFID" value={isLoading ? "—" : data?.cards.length ?? 0} note="kartu terdaftar" icon={CreditCard} />
      </div>
      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40">
          <h2 className="border-b border-zinc-800 px-5 py-4 font-medium text-zinc-100">Jadwal kelas saya</h2>
          {data?.schedules.length ? <div className="divide-y divide-zinc-800">{data.schedules.map((schedule) => <div key={schedule.id} className="flex items-center justify-between px-5 py-4"><div><p className="text-sm font-medium text-zinc-200">{schedule.mata_pelajaran}</p><p className="mt-1 text-xs text-zinc-500">{schedule.hari} · {schedule.ruang} · {schedule.teacher?.nama ?? "Pengajar"}</p></div><Badge>{schedule.jam_mulai.slice(0, 5)}</Badge></div>)}</div> : <EmptyState title="Belum ada jadwal" description="Jadwal kelas Anda akan muncul di sini." />}
        </section>
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40">
          <h2 className="border-b border-zinc-800 px-5 py-4 font-medium text-zinc-100">Riwayat absensi</h2>
          {data?.attendance.length ? <div className="divide-y divide-zinc-800">{data.attendance.map((record) => <div key={record.id} className="flex items-center justify-between px-5 py-4"><p className="text-sm text-zinc-300">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(record.waktu))} · {formatTime(record.waktu)}</p><Badge>{record.status}</Badge></div>)}</div> : <EmptyState title="Belum ada riwayat" description="Riwayat kehadiran akan muncul setelah absensi." />}
        </section>
      </div>
    </>
  );
}
