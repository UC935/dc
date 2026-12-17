"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { CalendarDays, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable, DataTableSkeleton } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ScheduleForm } from "@/components/features/schedule/schedule-form";
import { useUser } from "@/hooks/use-user";
import { useDeleteSchedule, useSaveSchedule, useSchedules } from "@/hooks/use-schedules";
import type { Schedule } from "@/types";
import { getErrorMessage } from "@/lib/utils";

export function SchedulePage() {
  const { data: profile } = useUser();
  const query = useSchedules();
  const save = useSaveSchedule();
  const remove = useDeleteSchedule();
  const [weekday, setWeekday] = useState("Semua hari");
  const [level, setLevel] = useState("Semua jenjang");
  const admin = profile?.role === "admin";
  const rows = useMemo(() => (query.data ?? []).filter((row) => (weekday === "Semua hari" || row.hari === weekday) && (level === "Semua jenjang" || row.jenjang === level)) as Schedule[], [level, query.data, weekday]);

  const columns = useMemo<ColumnDef<Schedule, unknown>[]>(() => [
    { accessorKey: "hari", header: "Hari" },
    { accessorKey: "jam_mulai", header: "Waktu", cell: ({ row }) => `${row.original.jam_mulai.slice(0, 5)}–${row.original.jam_selesai.slice(0, 5)}` },
    { accessorKey: "mata_pelajaran", header: "Mata pelajaran" },
    { id: "teacher", header: "Pengajar", accessorFn: (row) => row.teacher?.nama ?? row.teacher_id.slice(0, 8) },
    { accessorKey: "jenjang", header: "Jenjang" },
    { accessorKey: "ruang", header: "Ruang" },
    ...(admin ? [{
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: ({ row }: { row: { original: Schedule } }) => (
        <div className="flex items-center justify-end gap-1">
          <ScheduleForm schedule={row.original} onSave={(values, id) => save.mutateAsync({ values, id })} isSaving={save.isPending} error={save.error} />
          <Button size="icon" variant="ghost" aria-label="Hapus jadwal" onClick={() => { if (window.confirm("Hapus jadwal ini?")) remove.mutate(row.original.id); }}><Trash2 className="size-4 text-rose-400" /></Button>
        </div>
      ),
    }] : []),
  ], [admin, remove, save]);

  return (
    <>
      <PageHeader title="Jadwal kelas" description="Jadwal bimbingan belajar berdasarkan hari dan jenjang." action={admin ? <ScheduleForm onSave={(values, id) => save.mutateAsync({ values, id })} isSaving={save.isPending} error={save.error} /> : undefined} />
      {query.error && <p role="alert" className="mb-4 text-sm text-rose-300">{getErrorMessage(query.error)}</p>}
      {remove.error && <p role="alert" className="mb-4 text-sm text-rose-300">{getErrorMessage(remove.error)}</p>}
      <div className="mb-4 flex flex-wrap gap-3">
        <select aria-label="Filter hari" className="form-select max-w-48" value={weekday} onChange={(event) => setWeekday(event.target.value)}><option>Semua hari</option>{["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"].map((day) => <option key={day}>{day}</option>)}</select>
        <select aria-label="Filter jenjang" className="form-select max-w-48" value={level} onChange={(event) => setLevel(event.target.value)}><option>Semua jenjang</option>{["SD", "SMP", "SMA"].map((studyLevel) => <option key={studyLevel}>{studyLevel}</option>)}</select>
      </div>
      {query.isLoading ? <DataTableSkeleton columns={6} /> : <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40"><DataTable columns={columns} data={rows} emptyTitle="Jadwal belum tersedia" emptyDescription="Jadwal yang sesuai filter akan tampil di sini." /></div>}
      {rows.length === 0 && !query.isLoading && !query.error && <span className="sr-only"><EmptyState icon={CalendarDays} title="Tidak ada jadwal" description="Silakan ubah filter jadwal." /></span>}
    </>
  );
}
