"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { RfidScanInput } from "@/components/features/attendance/rfid-scan-input";
import { createAttendance, getTodayAttendance } from "@/services/api/attendance";
import { getRfidOwner } from "@/services/api/rfid";
import { getErrorMessage, formatDate, formatTime } from "@/lib/utils";
import { useUser } from "@/hooks/use-user";
import type { AttendanceStatus } from "@/types";

export function AttendancePage() {
  const queryClient = useQueryClient();
  const { data: profile } = useUser();
  const [result, setResult] = useState<{ name: string; uid: string; status: AttendanceStatus; time: string } | null>(null);
  const attendance = useQuery({ queryKey: ["attendance", "today"], queryFn: getTodayAttendance, refetchInterval: 30_000 });
  const scan = useMutation({
    mutationFn: async (uid: string) => {
      const owner = await getRfidOwner(uid);
      const row = await createAttendance({ rfid_uid: owner.uid, owner_id: owner.owner_id, owner_type: owner.owner_type, status: "hadir" });
      return { owner, row };
    },
    onSuccess: ({ owner, row }) => {
      setResult({ name: owner.owner_name, uid: owner.uid, status: row.status, time: row.waktu });
      queryClient.invalidateQueries({ queryKey: ["attendance", "today"] });
    },
  });

  if (profile && profile.role !== "admin" && profile.role !== "employee") return <p className="text-sm text-rose-300">Anda tidak memiliki akses untuk mencatat absensi.</p>;
  return (
    <>
      <PageHeader title="Input absensi" description="Pindai kartu anggota untuk mencatat kehadiran secara langsung." />
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-7">
          <RfidScanInput disabled={scan.isPending} onScan={(uid) => { setResult(null); scan.mutate(uid); }} />
          {scan.isPending && <div className="mt-5 flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-400"><Clock3 className="size-4 animate-pulse text-emerald-400" />Memverifikasi kartu…</div>}
          {scan.error && <div role="alert" className="mt-5 flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-300"><XCircle className="mt-0.5 size-4 shrink-0" />{getErrorMessage(scan.error)}</div>}
          {result && <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"><CheckCircle2 className="mt-0.5 size-5 text-emerald-400" /><div><p className="font-medium text-emerald-300">Absensi berhasil dicatat</p><p className="mt-1 text-sm text-zinc-300">{result.name} · UID {result.uid}</p><p className="mt-1 text-xs text-zinc-500">{formatDate(result.time)} pukul {formatTime(result.time)}</p></div></div>}
        </section>
        <section className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
          <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4"><div><h2 className="font-medium text-zinc-100">Riwayat hari ini</h2><p className="mt-1 text-xs text-zinc-500">{attendance.data?.length ?? 0} catatan</p></div><Badge>Hari ini</Badge></div>
          {attendance.isLoading ? <div className="space-y-3 p-5">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-10 animate-pulse rounded bg-zinc-800" />)}</div> : attendance.error ? <p className="p-5 text-sm text-rose-300">{getErrorMessage(attendance.error)}</p> : attendance.data?.length ? (
            <div className="divide-y divide-zinc-800">{attendance.data.map((record) => <div key={record.id} className="flex items-center justify-between gap-4 px-5 py-3.5"><div><p className="font-mono text-sm text-zinc-200">{record.rfid_uid}</p><p className="mt-1 text-xs text-zinc-500">{record.owner_type} · {formatTime(record.waktu)}</p></div><Badge>{record.status}</Badge></div>)}</div>
          ) : <div className="p-10 text-center text-sm text-zinc-500">Belum ada absensi hari ini.</div>}
        </section>
      </div>
    </>
  );
}
