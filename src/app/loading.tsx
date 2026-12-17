export default function Loading() {
  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="mx-auto max-w-6xl animate-pulse space-y-7">
        <div className="h-8 w-56 rounded bg-zinc-800" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-32 rounded-xl border border-zinc-800 bg-zinc-900" />)}</div>
        <div className="h-80 rounded-xl border border-zinc-800 bg-zinc-900" />
      </div>
    </div>
  );
}
