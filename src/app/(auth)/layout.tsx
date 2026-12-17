export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-5 py-12">
      <div className="pointer-events-none absolute -left-40 -top-40 size-[520px] rounded-full bg-emerald-500/[0.06] blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 size-[520px] rounded-full bg-teal-500/[0.05] blur-[120px]" />
      <div className="relative z-10">{children}</div>
    </main>
  );
}
