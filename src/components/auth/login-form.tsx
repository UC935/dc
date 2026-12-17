"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, BookOpen, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validations";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setServerError("");
    const { error } = await createClient().auth.signInWithPassword(values);
    if (error) {
      setServerError(error.message === "Invalid login credentials" ? "Email atau kata sandi tidak sesuai." : error.message);
      return;
    }
    const requestedPath = searchParams.get("next");
    const next = requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : "/dashboard";
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mb-9 inline-flex items-center gap-2.5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950"><BookOpen className="size-5" /></span>
        <span className="text-lg font-semibold tracking-tight text-zinc-100">ruang<span className="text-emerald-400">belajar</span></span>
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Selamat datang kembali</h1>
      <p className="mt-2 text-sm text-zinc-400">Masuk untuk mengelola aktivitas bimbingan belajar.</p>
      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" placeholder="nama@contoh.com" {...register("email")} />{errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}</div>
        <div><Label htmlFor="password">Kata sandi</Label><Input id="password" type="password" autoComplete="current-password" placeholder="Masukkan kata sandi" {...register("password")} />{errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}</div>
        {serverError && <p role="alert" className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{serverError}</p>}
        <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : <>Masuk <ArrowRight className="size-4" /></>}</Button>
      </form>
      <p className="mt-7 text-center text-xs text-zinc-500">Akun dikelola oleh administrator. <Link className="text-emerald-400 hover:text-emerald-300" href="/register">Daftar akun</Link></p>
    </div>
  );
}
