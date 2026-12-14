export default function Loading() {
  const block = "animate-pulse rounded-xl bg-zinc-200/70 dark:bg-zinc-800";
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className={`mb-6 h-12 w-72 ${block}`} />
      <div className="flex flex-col gap-6">
        <div className={`h-20 ${block}`} />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-28 ${block}`} />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className={`h-80 ${block}`} />
          <div className={`h-80 ${block}`} />
        </div>
        <div className={`h-96 ${block}`} />
      </div>
    </main>
  );
}
