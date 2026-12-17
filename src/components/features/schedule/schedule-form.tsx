"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Pencil, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { scheduleSchema } from "@/lib/validations";
import { STUDY_LEVELS, WEEKDAYS } from "@/lib/constants";
import type { ScheduleInput } from "@/services/api/schedule";
import { getErrorMessage } from "@/lib/utils";
import type { Schedule } from "@/types";

type ScheduleValues = z.infer<typeof scheduleSchema>;

export function ScheduleForm({ schedule, onSave, isSaving, error }: { schedule?: Schedule; onSave: (values: ScheduleInput, id?: string) => Promise<unknown>; isSaving: boolean; error?: unknown }) {
  const [open, setOpen] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const teachersQuery = useQuery({
    queryKey: ["teachers", "schedule-form"],
    queryFn: async () => {
      const { data, error } = await createClient().from("teachers").select("id, nama").eq("status", "aktif").order("nama");
      if (error) throw error;
      return data;
    },
    enabled: open,
  });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: schedule
      ? {
          hari: schedule.hari,
          jam_mulai: schedule.jam_mulai.slice(0, 5),
          jam_selesai: schedule.jam_selesai.slice(0, 5),
          mata_pelajaran: schedule.mata_pelajaran,
          teacher_id: schedule.teacher_id,
          ruang: schedule.ruang,
          jenjang: schedule.jenjang,
        }
      : { hari: "Senin", jenjang: "SMP" },
  });

  useEffect(() => {
    if (!open) return;
    reset(schedule
      ? {
          hari: schedule.hari,
          jam_mulai: schedule.jam_mulai.slice(0, 5),
          jam_selesai: schedule.jam_selesai.slice(0, 5),
          mata_pelajaran: schedule.mata_pelajaran,
          teacher_id: schedule.teacher_id,
          ruang: schedule.ruang,
          jenjang: schedule.jenjang,
        }
      : { hari: "Senin", jenjang: "SMP" });
  }, [open, reset, schedule]);

  async function submit(values: ScheduleValues) {
    setSubmitError("");
    try {
      await onSave(values, schedule?.id);
      reset();
      setOpen(false);
    } catch (saveError) {
      setSubmitError(getErrorMessage(saveError));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size={schedule ? "icon" : "default"} variant={schedule ? "ghost" : "primary"} aria-label={schedule ? "Ubah jadwal" : undefined} onClick={() => setOpen(true)}>{schedule ? <Pencil className="size-4" /> : <><Plus className="size-4" />Tambah jadwal</>}</Button>
      <DialogContent>
        <DialogHeader><DialogTitle>{schedule ? "Ubah jadwal kelas" : "Tambah jadwal kelas"}</DialogTitle><DialogDescription>Atur jadwal pelajaran dan pengajar.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="hari">Hari</Label><select id="hari" className="form-select" {...register("hari")}>{WEEKDAYS.map((day) => <option key={day}>{day}</option>)}</select>{errors.hari && <p className="field-error">{errors.hari.message}</p>}</div>
            <div><Label htmlFor="jenjang">Jenjang</Label><select id="jenjang" className="form-select" {...register("jenjang")}>{STUDY_LEVELS.map((level) => <option key={level}>{level}</option>)}</select>{errors.jenjang && <p className="field-error">{errors.jenjang.message}</p>}</div>
            <div><Label htmlFor="mata_pelajaran">Mata pelajaran</Label><Input id="mata_pelajaran" {...register("mata_pelajaran")} />{errors.mata_pelajaran && <p className="field-error">{errors.mata_pelajaran.message}</p>}</div>
            <div><Label htmlFor="teacher_id">Pengajar</Label><select id="teacher_id" className="form-select" {...register("teacher_id")}><option value="">Pilih pengajar</option>{teachersQuery.data?.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.nama}</option>)}</select>{errors.teacher_id && <p className="field-error">{errors.teacher_id.message}</p>}{teachersQuery.error ? <p className="field-error">{getErrorMessage(teachersQuery.error)}</p> : null}</div>
            <div><Label htmlFor="jam_mulai">Jam mulai</Label><Input id="jam_mulai" type="time" {...register("jam_mulai")} />{errors.jam_mulai && <p className="field-error">{errors.jam_mulai.message}</p>}</div>
            <div><Label htmlFor="jam_selesai">Jam selesai</Label><Input id="jam_selesai" type="time" {...register("jam_selesai")} />{errors.jam_selesai && <p className="field-error">{errors.jam_selesai.message}</p>}</div>
            <div className="sm:col-span-2"><Label htmlFor="ruang">Ruang</Label><Input id="ruang" {...register("ruang")} />{errors.ruang && <p className="field-error">{errors.ruang.message}</p>}</div>
          </div>
          {submitError ? <p role="alert" className="field-error">{submitError}</p> : error ? <p role="alert" className="field-error">{getErrorMessage(error)}</p> : null}
          <div className="flex justify-end"><Button disabled={isSaving}>{isSaving && <LoaderCircle className="size-4 animate-spin" />}Simpan jadwal</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
