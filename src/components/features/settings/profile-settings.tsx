"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Save } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useUser } from "@/hooks/use-user";
import { updateProfile } from "@/services/api/profile";
import { getErrorMessage } from "@/lib/utils";

const profileSchema = z.object({
  nama: z.string().min(2, "Nama minimal 2 karakter."),
  avatar_url: z.union([z.string().url("Masukkan URL yang valid."), z.literal("")]),
});
type ProfileValues = z.infer<typeof profileSchema>;

export function ProfileSettings() {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useUser();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { nama: "", avatar_url: "" },
  });
  useEffect(() => {
    if (profile) reset({ nama: profile.nama, avatar_url: profile.avatar_url ?? "" });
  }, [profile, reset]);
  const save = useMutation({
    mutationFn: (values: ProfileValues) => updateProfile(profile!.id, { nama: values.nama, avatar_url: values.avatar_url || null }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["current-user"] }),
  });

  return (
    <>
      <PageHeader title="Pengaturan" description="Perbarui informasi profil dan preferensi aplikasi." />
      <section className="max-w-2xl rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-7">
        <h2 className="font-medium text-zinc-100">Profil saya</h2>
        <p className="mt-1 text-sm text-zinc-500">Email dan peran akun hanya dapat diubah administrator.</p>
        {profile && <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><Label htmlFor="email">Email</Label><Input id="email" value={profile.email} disabled /></div><div><Label htmlFor="role">Peran</Label><Input id="role" value={profile.role} disabled /></div></div>}
        <form className="mt-5 space-y-4" onSubmit={handleSubmit((values) => save.mutate(values))} noValidate>
          <div><Label htmlFor="nama">Nama lengkap</Label><Input id="nama" disabled={isLoading} {...register("nama")} />{errors.nama && <p className="field-error">{errors.nama.message}</p>}</div>
          <div><Label htmlFor="avatar_url">URL foto profil (opsional)</Label><Input id="avatar_url" type="url" placeholder="https://..." {...register("avatar_url")} />{errors.avatar_url && <p className="field-error">{errors.avatar_url.message}</p>}</div>
          {save.error && <p role="alert" className="field-error">{getErrorMessage(save.error)}</p>}
          {save.isSuccess && <p role="status" className="text-sm text-emerald-400">Profil berhasil diperbarui.</p>}
          <Button disabled={save.isPending || isLoading}>{save.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}Simpan perubahan</Button>
        </form>
      </section>
    </>
  );
}
