"use client";

import type { Rating } from "@/lib/books";
import { RATINGS } from "@/lib/stats";

type Props = {
  ratings: Rating[];
  onRatingsChange: (r: Rating[]) => void;
  priceMin: number;
  priceMax: number;
  bounds: { min: number; max: number };
  onPriceMinChange: (n: number) => void;
  onPriceMaxChange: (n: number) => void;
  onReset: () => void;
};

export default function FilterBar(p: Props) {
  const toggle = (r: Rating) => {
    const on = p.ratings.includes(r);
    if (on && p.ratings.length === 1) return; // keep at least one rating selected
    p.onRatingsChange(on ? p.ratings.filter((x) => x !== r) : [...p.ratings, r].sort());
  };

  // No clamping while typing (would fight the user mid-keystroke); min > max is swapped in applyFilters.
  const clamp = (v: string, fallback: number) => {
    const n = Number(v);
    return v === "" || Number.isNaN(n) ? fallback : n;
  };

  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <fieldset>
        <legend className="mb-2 text-xs font-medium text-zinc-500">별점</legend>
        <div className="flex gap-1.5">
          {RATINGS.map((r) => {
            const on = p.ratings.includes(r);
            return (
              <button
                key={r}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(r)}
                className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                  on
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
                }`}
              >
                {r}★
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-medium text-zinc-500">
          가격 범위 (£{p.bounds.min}–£{p.bounds.max})
        </legend>
        <div className="flex items-center gap-2 text-sm">
          <PriceInput
            label="최소 가격"
            value={p.priceMin}
            bounds={p.bounds}
            onChange={(v) => p.onPriceMinChange(clamp(v, p.bounds.min))}
          />
          <span className="text-zinc-400">~</span>
          <PriceInput
            label="최대 가격"
            value={p.priceMax}
            bounds={p.bounds}
            onChange={(v) => p.onPriceMaxChange(clamp(v, p.bounds.max))}
          />
        </div>
      </fieldset>

      <button
        type="button"
        onClick={p.onReset}
        className="ml-auto rounded-md px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
      >
        필터 초기화
      </button>
    </div>
  );
}

function PriceInput({
  label,
  value,
  bounds,
  onChange,
}: {
  label: string;
  value: number;
  bounds: { min: number; max: number };
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-1 rounded-md border border-zinc-300 px-2 py-1 dark:border-zinc-700">
      <span className="text-zinc-400">£</span>
      <input
        type="number"
        aria-label={label}
        min={bounds.min}
        max={bounds.max}
        step={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-16 bg-transparent tabular-nums outline-none"
      />
    </label>
  );
}
