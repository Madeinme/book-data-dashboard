import { formatGBP } from "@/lib/stats";

type Stats = { count: number; avgPrice: number | null; avgRating: number | null };

export default function KpiCards({ stats, total }: { stats: Stats; total: number }) {
  const items = [
    { label: "총 권수", value: `${stats.count}`, sub: `전체 ${total}권 중` },
    {
      label: "평균 가격",
      value: stats.avgPrice === null ? "–" : formatGBP(stats.avgPrice),
      sub: "GBP",
    },
    {
      label: "평균 별점",
      value: stats.avgRating === null ? "–" : `${stats.avgRating.toFixed(2)} ★`,
      sub: "5점 만점",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((it) => (
        <div
          key={it.label}
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <p className="text-sm text-zinc-500">{it.label}</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{it.value}</p>
          <p className="mt-1 text-xs text-zinc-400">{it.sub}</p>
        </div>
      ))}
    </div>
  );
}
