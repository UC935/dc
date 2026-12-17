import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-center">
      <div><p className="text-sm font-semibold text-emerald-400">404</p><h1 className="mt-2 text-2xl font-semibold text-zinc-100">Halaman tidak ditemukan</h1><p className="mt-2 text-sm text-zinc-400">Halaman yang Anda cari tidak tersedia.</p><Link className="mt-6 inline-block text-sm text-emerald-400 hover:text-emerald-300" href="/dashboard">Kembali ke dashboard</Link></div>
    </main>
  );
}
