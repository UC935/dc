"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, BookOpen, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validations";

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });
  const publicSignupEnabled = process.env.NEXT_PUBLIC_ALLOW_PUBLIC_SIGNUP === "true";

  async function onSubmit(values: RegisterValues) {
    setError("");
    const { data, error: signUpError } = await createClient().auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { nama: values.nama } },
    });
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (!data.session) {
      setMessage("Pendaftaran berhasil. Periksa email untuk konfirmasi, lalu masuk setelah akun diaktifkan.");
      return;
    }
    setMessage("Akun berhasil dibuat. Hubungi administrator untuk menghubungkan profil pelajar.");
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <Link href="/login" className="mb-9 inline-flex items-center gap-2.5"><span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950"><BookOpen className="size-5" /></span><span className="text-lg font-semibold tracking-tight text-zinc-100">ruang<span className="text-emerald-400">belajar</span></span></Link>
      <Link href="/login" className="mb-5 flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300"><ArrowLeft className="size-3" /> Kembali ke masuk</Link>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Buat akun</h1>
      <p className="mt-2 text-sm text-zinc-400">{publicSignupEnabled ? "Akun baru otomatis mendapat peran pelajar. Administrator dapat mengubah peran melalui Supabase." : "Pendaftaran mandiri dinonaktifkan. Hubungi administrator untuk mendapatkan akun."}</p>
      {!publicSignupEnabled && <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm text-zinc-400">Administrator membuat akun melalui Supabase Auth. Setelah akun dibuat, peran dan profil anggota dihubungkan pada tabel profiles dan data anggota.</div>}
      {publicSignupEnabled && (
      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div><Label htmlFor="nama">Nama lengkap</Label><Input id="nama" autoComplete="name" {...register("nama")} />{errors.nama && <p className="mt-1 text-xs text-rose-400">{errors.nama.message}</p>}</div>
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" {...register("email")} />{errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}</div>
        <div><Label htmlFor="password">Kata sandi</Label><Input id="password" type="password" autoComplete="new-password" {...register("password")} />{errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}</div>
        {error && <p role="alert" className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
        {message && <p role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{message}</p>}
        <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : "Daftar"}</Button>
      </form>
      )}
    </div>
  );
}
