"use client";

import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable, DataTableSkeleton } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAttendanceReport } from "@/services/api/attendance";
import { getErrorMessage, formatDate, formatTime } from "@/lib/utils";
import type { Attendance, AttendanceStatus } from "@/types";

export function AttendanceReport() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("Semua status");
  const [level, setLevel] = useState("Semua jenjang");
  const [ownerType, setOwnerType] = useState("Semua anggota");
  const filters = {
    from: from ? new Date(`${from}T00:00:00`).toISOString() : null,
    to: to ? new Date(`${to}T23:59:59.999`).toISOString() : null,
    status: status === "Semua status" ? null : status as AttendanceStatus,
    jenjang: level === "Semua jenjang" ? null : level,
  };
  const query = useQuery({
    queryKey: ["attendance", "report", filters],
    queryFn: () => getAttendanceReport(filters),
  });
  const rows = useMemo(() => (query.data ?? []).filter((row) => ownerType === "Semua anggota" || row.owner_type === ownerType), [ownerType, query.data]);

  const columns = useMemo<ColumnDef<Attendance, unknown>[]>(() => [
    { accessorKey: "waktu", header: "Waktu", cell: ({ getValue }) => `${formatDate(getValue<string>())} · ${formatTime(getValue<string>())}` },
    { accessorKey: "owner_name", header: "Nama anggota", cell: ({ getValue }) => getValue<string | null>() ?? "—" },
    { accessorKey: "rfid_uid", header: "UID RFID", cell: ({ getValue }) => <span className="font-mono">{getValue<string>()}</span> },
    { accessorKey: "owner_type", header: "Jenis anggota", cell: ({ getValue }) => ({ student: "Pelajar", teacher: "Pengajar", employee: "Karyawan" }[getValue<Attendance["owner_type"]>()]) },
    { accessorKey: "jenjang", header: "Jenjang", cell: ({ getValue }) => getValue<string | null>() ?? "—" },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <Badge className={getValue<AttendanceStatus>() === "hadir" ? "" : "border-amber-500/20 bg-amber-500/10 text-amber-300"}>{getValue<AttendanceStatus>()}</Badge> },
  ], []);

  function exportCsv() {
    const header = ["Waktu", "Nama anggota", "UID RFID", "Jenis anggota", "Jenjang", "Status"];
    const lines = rows.map((row) => [row.waktu, row.owner_name ?? "", row.rfid_uid, row.owner_type, row.jenjang ?? "", row.status].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","));
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-absensi-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const counts = { hadir: rows.filter((row) => row.status === "hadir").length, izin: rows.filter((row) => row.status === "izin").length, sakit: rows.filter((row) => row.status === "sakit").length, alpa: rows.filter((row) => row.status === "alpa").length };
  return (
    <>
      <PageHeader title="Laporan absensi" description="Pantau dan unduh rekap kehadiran anggota." action={<Button variant="secondary" onClick={exportCsv} disabled={!rows.length}><Download className="size-4" />Ekspor CSV</Button>} />
      {query.error && <p role="alert" className="mb-4 text-sm text-rose-300">{getErrorMessage(query.error)}</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Hadir" value={counts.hadir} note="catatan terfilter" icon={Download} />
        <StatCard title="Izin" value={counts.izin} note="catatan terfilter" icon={Download} />
        <StatCard title="Sakit" value={counts.sakit} note="catatan terfilter" icon={Download} />
        <StatCard title="Alpa" value={counts.alpa} note="catatan terfilter" icon={Download} />
      </div>
      <section className="mt-6 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
        <div className="grid gap-3 border-b border-zinc-800 p-4 sm:grid-cols-2 xl:grid-cols-5">
          <div><label htmlFor="from" className="mb-1.5 block text-xs text-zinc-500">Dari tanggal</label><Input id="from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></div>
          <div><label htmlFor="to" className="mb-1.5 block text-xs text-zinc-500">Sampai tanggal</label><Input id="to" type="date" value={to} onChange={(event) => setTo(event.target.value)} /></div>
          <div><label htmlFor="level" className="mb-1.5 block text-xs text-zinc-500">Jenjang</label><select id="level" className="form-select" value={level} onChange={(event) => setLevel(event.target.value)}>{["Semua jenjang", "SD", "SMP", "SMA"].map((item) => <option key={item}>{item}</option>)}</select></div>
          <div><label htmlFor="status" className="mb-1.5 block text-xs text-zinc-500">Status</label><select id="status" className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}>{["Semua status", "hadir", "izin", "sakit", "alpa"].map((item) => <option key={item}>{item}</option>)}</select></div>
          <div><label htmlFor="ownerType" className="mb-1.5 block text-xs text-zinc-500">Jenis anggota</label><select id="ownerType" className="form-select" value={ownerType} onChange={(event) => setOwnerType(event.target.value)}>{["Semua anggota", "student", "teacher", "employee"].map((item) => <option key={item}>{item}</option>)}</select></div>
        </div>
        {query.isLoading ? <DataTableSkeleton columns={6} /> : <DataTable columns={columns} data={rows} emptyTitle="Tidak ada catatan absensi" emptyDescription="Coba ubah rentang tanggal atau filter yang dipilih." />}
      </section>
    </>
  );
}
