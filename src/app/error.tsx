"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Kesalahan aplikasi:", error);
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-center">
      <div className="max-w-md">
        <p className="text-sm font-medium text-rose-400">Terjadi kesalahan</p>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-100">Halaman tidak dapat dimuat</h1>
        <p className="mt-2 text-sm text-zinc-400">Coba muat ulang halaman. Jika masalah berlanjut, periksa koneksi dan konfigurasi Supabase.</p>
        <Button className="mt-6" onClick={reset}>Coba lagi</Button>
      </div>
    </div>
  );
}
