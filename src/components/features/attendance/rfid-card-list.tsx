"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { CreditCard, LoaderCircle, Plus, ShieldOff, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { DataTable, DataTableSkeleton } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { useUser } from "@/hooks/use-user";
import { createRfidCard, getRfidCards, getRfidOwners, ownerTypeLabel, setRfidCardStatus } from "@/services/api/rfid";
import { getErrorMessage } from "@/lib/utils";
import { rfidSchema } from "@/lib/validations";
import type { RfidCard } from "@/types";

type RfidValues = z.infer<typeof rfidSchema>;
type OwnerOption = { owner_id: string; owner_type: RfidValues["owner_type"]; owner_name: string };

export function RfidCardList() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data: profile } = useUser();
  const cards = useQuery({ queryKey: ["rfid-cards"], queryFn: getRfidCards });
  const owners = useQuery({ queryKey: ["rfid-owners"], queryFn: getRfidOwners });
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<RfidValues>({ resolver: zodResolver(rfidSchema), defaultValues: { owner_type: "student" } });
  const save = useMutation({
    mutationFn: createRfidCard,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["rfid-cards"] });
      setOpen(false);
      reset();
    },
  });
  const toggle = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "aktif" | "diblokir" }) => setRfidCardStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rfid-cards"] }),
  });
  const ownerType = useWatch({ control, name: "owner_type" });
  const ownerOptions = (owners.data ?? []) as OwnerOption[];
  const filteredOwners = ownerOptions.filter((owner) => owner.owner_type === ownerType);
  const ownerNames = new Map(ownerOptions.map((owner) => [owner.owner_id, owner.owner_name]));
  const rows = (cards.data ?? []).map((card) => ({ ...card, owner_name: ownerNames.get(card.owner_id) }));

  const columns = useMemo<ColumnDef<RfidCard, unknown>[]>(() => [
    { accessorKey: "uid", header: "UID kartu", cell: ({ getValue }) => <span className="font-mono text-zinc-100">{getValue<string>()}</span> },
    { accessorKey: "owner_name", header: "Pemilik", cell: ({ row }) => <div><p className="font-medium text-zinc-200">{row.original.owner_name ?? "Nama tidak tersedia"}</p><p className="text-xs text-zinc-500">{ownerTypeLabel(row.original.owner_type)}</p></div> },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <Badge className={getValue() === "aktif" ? "" : "border-rose-500/20 bg-rose-500/10 text-rose-300"}>{getValue() === "aktif" ? "Aktif" : "Diblokir"}</Badge> },
    { id: "action", header: "", enableSorting: false, cell: ({ row }) => {
      const active = row.original.status === "aktif";
      return <Button size="sm" variant="ghost" onClick={() => toggle.mutate({ id: row.original.id, status: active ? "diblokir" : "aktif" })}>{active ? <><ShieldOff className="size-4" />Blokir</> : <><ShieldCheck className="size-4" />Aktifkan</>}</Button>;
    } },
  ], [toggle]);

  function submit(values: RfidValues) {
    save.mutate(values);
  }

  if (profile && profile.role !== "admin" && profile.role !== "employee") return <p className="text-sm text-rose-300">Anda tidak memiliki akses untuk mengelola kartu.</p>;
  return (
    <>
      <PageHeader title="Kartu RFID" description="Daftarkan, aktifkan, atau blokir kartu anggota." action={
        <Dialog open={open} onOpenChange={setOpen}>
          <Button onClick={() => setOpen(true)}><Plus className="size-4" />Daftarkan kartu</Button>
          <DialogContent>
            <DialogHeader><DialogTitle>Daftarkan kartu RFID</DialogTitle><DialogDescription>Hubungkan UID kartu dengan satu anggota aktif.</DialogDescription></DialogHeader>
            <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
              <div><Label htmlFor="uid">UID kartu</Label><Input id="uid" autoFocus placeholder="Contoh: 04A1B2C3" {...register("uid")} />{errors.uid && <p className="field-error">{errors.uid.message}</p>}</div>
              <div><Label htmlFor="owner_type">Jenis anggota</Label><select id="owner_type" className="form-select" {...register("owner_type")}><option value="student">Pelajar</option><option value="teacher">Pengajar</option><option value="employee">Karyawan</option></select></div>
              <div><Label htmlFor="owner_id">Pemilik kartu</Label><select id="owner_id" className="form-select" {...register("owner_id")}><option value="">Pilih anggota</option>{filteredOwners.map((owner) => <option key={owner.owner_id} value={owner.owner_id}>{owner.owner_name}</option>)}</select>{errors.owner_id && <p className="field-error">{errors.owner_id.message}</p>}{owners.error && <p className="field-error">{getErrorMessage(owners.error)}</p>}</div>
              {(save.error || toggle.error) && <p role="alert" className="field-error">{getErrorMessage(save.error ?? toggle.error)}</p>}
              <div className="flex justify-end"><Button disabled={save.isPending}>{save.isPending && <LoaderCircle className="size-4 animate-spin" />}Simpan kartu</Button></div>
            </form>
          </DialogContent>
        </Dialog>
      } />
      {cards.error && <p role="alert" className="mb-4 text-sm text-rose-300">{getErrorMessage(cards.error)}</p>}
      {toggle.error && <p role="alert" className="mb-4 text-sm text-rose-300">{getErrorMessage(toggle.error)}</p>}
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
        {cards.isLoading ? <DataTableSkeleton columns={4} /> : <DataTable columns={columns} data={rows} emptyTitle="Belum ada kartu RFID" emptyDescription="Daftarkan kartu anggota untuk memulai absensi." />}
      </div>
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.03] p-4 text-xs leading-relaxed text-zinc-400"><CreditCard className="mt-0.5 size-4 shrink-0 text-emerald-400" /><span>UID kartu hanya bisa terhubung ke satu anggota. Pastikan kartu aktif untuk menerima pemindaian absensi.</span></div>
    </>
  );
}
