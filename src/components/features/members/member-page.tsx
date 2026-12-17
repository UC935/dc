"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable, DataTableSkeleton } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MemberForm } from "@/components/features/members/member-form";
import { useDeleteMember, useMembers, useSaveMember, type MemberKind, type MemberRecord, type MemberValues } from "@/hooks/use-members";
import { getErrorMessage } from "@/lib/utils";

const copy: Record<MemberKind, { title: string; description: string; singular: string }> = {
  students: { title: "Data Pelajar", description: "Kelola profil, kontak wali, jenjang, dan status pelajar.", singular: "pelajar" },
  teachers: { title: "Data Pengajar", description: "Kelola pengajar dan mata pelajaran yang diampu.", singular: "pengajar" },
  employees: { title: "Data Karyawan", description: "Kelola staf operasional bimbingan belajar.", singular: "karyawan" },
};

export function MemberPage({ kind }: { kind: MemberKind }) {
  const { data = [], isLoading, error } = useMembers(kind);
  const save = useSaveMember(kind);
  const remove = useDeleteMember(kind);
  const [editing, setEditing] = useState<MemberRecord | undefined>();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const item = copy[kind];
  const rows = data as MemberRecord[];

  const columns = useMemo<ColumnDef<MemberRecord, unknown>[]>(() => [
    {
      accessorKey: "nama",
      header: "Nama",
      cell: ({ row }) => <div className="flex items-center gap-3"><span className="flex size-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold text-emerald-300">{row.original.nama.slice(0, 1).toUpperCase()}</span><div><p className="font-medium text-zinc-100">{row.original.nama}</p><p className="text-xs text-zinc-500">{row.original.no_hp}</p></div></div>,
    },
    {
      id: "identifier",
      header: kind === "students" ? "NIS" : "NIP",
      accessorFn: (row) => "nis" in row ? row.nis : row.nip,
    },
    {
      id: "detail",
      header: kind === "students" ? "Jenjang" : kind === "teachers" ? "Mata pelajaran" : "Jabatan",
      accessorFn: (row) => "jenjang" in row ? row.jenjang : "mata_pelajaran" in row ? row.mata_pelajaran : row.jabatan,
    },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <Badge className={getValue() === "aktif" ? "" : "border-zinc-700 bg-zinc-800 text-zinc-400"}>{getValue() === "aktif" ? "Aktif" : "Nonaktif"}</Badge> },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" aria-label="Ubah data" onClick={() => { setEditing(row.original); setDialogOpen(true); setFormKey((key) => key + 1); }}><Pencil className="size-4" /></Button>
          <Button size="icon" variant="ghost" aria-label="Hapus data" onClick={() => {
            if (window.confirm(`Hapus ${item.singular} ${row.original.nama}?`)) remove.mutate(row.original.id);
          }}><Trash2 className="size-4 text-rose-400" /></Button>
        </div>
      ),
    },
  ], [item.singular, kind, remove]);

  function saveMember(values: MemberValues) {
    save.mutate({ id: editing?.id, values }, { onSuccess: () => { setEditing(undefined); setDialogOpen(false); setFormKey((key) => key + 1); } });
  }

  return (
    <>
      <PageHeader title={item.title} description={item.description} />
      {remove.error && <p role="alert" className="mb-4 text-sm text-rose-300">{getErrorMessage(remove.error)}</p>}
      {isLoading ? <DataTableSkeleton /> : error ? (
        <div role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-6 text-sm text-rose-300">{getErrorMessage(error)}</div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
          <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4"><div><p className="font-medium text-zinc-100">{item.title}</p><p className="mt-0.5 text-xs text-zinc-500">{rows.length} {item.singular}</p></div>
            <Button size="sm" onClick={() => { setEditing(undefined); setDialogOpen(true); }}><Plus className="size-4" />Tambah data</Button>
          </div>
          <DataTable columns={columns} data={rows} searchPlaceholder={`Cari ${item.singular}...`} emptyTitle={`Belum ada data ${item.singular}`} emptyDescription="Tambahkan data pertama menggunakan tombol di atas." />
        </div>
      )}
      <MemberForm
        key={`${kind}-${editing?.id ?? "new"}-${formKey}`}
        kind={kind}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        member={editing}
        onSave={saveMember}
        isSaving={save.isPending}
        error={save.error ? getErrorMessage(save.error) : undefined}
      />
    </>
  );
}
