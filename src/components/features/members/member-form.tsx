"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { employeeSchema, studentSchema, teacherSchema } from "@/lib/validations";
import type { MemberKind, MemberRecord, MemberValues } from "@/hooks/use-members";

type MemberFormValues = z.input<typeof studentSchema> | z.input<typeof teacherSchema> | z.input<typeof employeeSchema>;
type FieldName = "nama" | "nis" | "jenjang" | "wali_murid" | "no_hp" | "status" | "rfid_uid" | "profile_id" | "nip" | "mata_pelajaran" | "jabatan";

const fields: Record<MemberKind, { name: FieldName; label: string; type?: string; options?: string[] }[]> = {
  students: [
    { name: "nama", label: "Nama lengkap" }, { name: "nis", label: "NIS" },
    { name: "jenjang", label: "Jenjang", options: ["SD", "SMP", "SMA"] },
    { name: "wali_murid", label: "Wali murid" }, { name: "no_hp", label: "Nomor telepon", type: "tel" },
    { name: "status", label: "Status", options: ["aktif", "nonaktif"] },
    { name: "rfid_uid", label: "UID RFID (opsional)" }, { name: "profile_id", label: "ID profil Supabase (opsional)" },
  ],
  teachers: [
    { name: "nama", label: "Nama lengkap" }, { name: "nip", label: "NIP" },
    { name: "mata_pelajaran", label: "Mata pelajaran" }, { name: "no_hp", label: "Nomor telepon", type: "tel" },
    { name: "status", label: "Status", options: ["aktif", "nonaktif"] },
    { name: "rfid_uid", label: "UID RFID (opsional)" }, { name: "profile_id", label: "ID profil Supabase (opsional)" },
  ],
  employees: [
    { name: "nama", label: "Nama lengkap" }, { name: "nip", label: "NIP" },
    { name: "jabatan", label: "Jabatan" }, { name: "no_hp", label: "Nomor telepon", type: "tel" },
    { name: "status", label: "Status", options: ["aktif", "nonaktif"] },
    { name: "rfid_uid", label: "UID RFID (opsional)" }, { name: "profile_id", label: "ID profil Supabase (opsional)" },
  ],
};

const labels: Record<MemberKind, { title: string; singular: string }> = {
  students: { title: "Pelajar", singular: "pelajar" },
  teachers: { title: "Pengajar", singular: "pengajar" },
  employees: { title: "Karyawan", singular: "karyawan" },
};

/** Reusable React Hook Form + Zod editor for all member entity types. */
export function MemberForm({ kind, open, onOpenChange, member, onSave, isSaving, error }: {
  kind: MemberKind;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member?: MemberRecord;
  onSave: (values: MemberValues) => void;
  isSaving: boolean;
  error?: string;
}) {
  const schema = kind === "students" ? studentSchema : kind === "teachers" ? teacherSchema : employeeSchema;
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MemberFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nama: "", no_hp: "", status: "aktif" },
  });

  useEffect(() => {
    if (!open) return;
    reset(member ? { ...member, rfid_uid: member.rfid_uid ?? "", profile_id: member.profile_id ?? "" } : { nama: "", no_hp: "", status: "aktif" });
  }, [member, open, reset]);

  function submit(values: MemberFormValues) {
    onSave({
      ...values,
      rfid_uid: values.rfid_uid || null,
      profile_id: values.profile_id || null,
    } as MemberValues);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{member ? "Ubah" : "Tambah"} {labels[kind].singular}</DialogTitle>
          <DialogDescription>Isi data {labels[kind].singular} di bawah ini.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields[kind].map((field) => {
              const fieldError = errors[field.name as keyof typeof errors];
              return (
                <div key={field.name} className={field.name === "profile_id" ? "sm:col-span-2" : ""}>
                  <Label htmlFor={field.name}>{field.label}</Label>
                  {field.options ? (
                    <select id={field.name} className="h-10 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-200 outline-none focus:border-emerald-500" {...register(field.name as never)}>
                      {field.options.map((option) => <option key={option} value={option}>{option === "aktif" ? "Aktif" : option === "nonaktif" ? "Nonaktif" : option}</option>)}
                    </select>
                  ) : <Input id={field.name} type={field.type ?? "text"} placeholder={field.name === "profile_id" ? "UUID profil terkait" : undefined} {...register(field.name as never)} />}
                  {fieldError?.message && <p className="mt-1 text-xs text-rose-400">{String(fieldError.message)}</p>}
                </div>
              );
            })}
          </div>
          {error && <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Batal</Button>
            <Button disabled={isSaving}>{isSaving && <LoaderCircle className="size-4 animate-spin" />}Simpan</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
