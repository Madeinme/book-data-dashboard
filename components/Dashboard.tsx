"use client";

import { useMemo, useState } from "react";
import type { Book, Rating } from "@/lib/books";
import {
  RATINGS,
  applyFilters,
  kpis,
  priceBounds,
  priceHistogram,
  ratingCounts,
} from "@/lib/stats";
import FilterBar from "./FilterBar";
import KpiCards from "./KpiCards";
import RatingBarChart from "./RatingBarChart";
import PriceHistogram from "./PriceHistogram";
import TopBooksTable from "./TopBooksTable";
import Card from "./Card";

export default function Dashboard({ books }: { books: Book[] }) {
  const bounds = useMemo(() => {
    const b = priceBounds(books);
    return { min: Math.floor(b.min), max: Math.ceil(b.max) };
  }, [books]);

  const [ratings, setRatings] = useState<Rating[]>(RATINGS);
  const [priceMin, setPriceMin] = useState(bounds.min);
  const [priceMax, setPriceMax] = useState(bounds.max);

  const filtered = useMemo(
    () => applyFilters(books, { ratings, priceMin, priceMax }),
    [books, ratings, priceMin, priceMax],
  );
  const stats = useMemo(() => kpis(filtered), [filtered]);
  const byRating = useMemo(() => ratingCounts(filtered), [filtered]);
  const histogram = useMemo(() => priceHistogram(filtered, bounds), [filtered, bounds]);

  const reset = () => {
    setRatings(RATINGS);
    setPriceMin(bounds.min);
    setPriceMax(bounds.max);
  };

  const empty = filtered.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <FilterBar
        ratings={ratings}
        onRatingsChange={setRatings}
        priceMin={priceMin}
        priceMax={priceMax}
        bounds={bounds}
        onPriceMinChange={setPriceMin}
        onPriceMaxChange={setPriceMax}
        onReset={reset}
      />

      <KpiCards stats={stats} total={books.length} />

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="별점별 권수">
          {empty ? <Empty /> : <RatingBarChart data={byRating} selected={ratings} />}
        </Card>
        <Card title="가격 분포 (£10 구간)">
          {empty ? <Empty /> : <PriceHistogram data={histogram} />}
        </Card>
      </div>

      <Card title="Top 10">
        {empty ? <Empty /> : <TopBooksTable books={filtered} />}
      </Card>
    </div>
  );
}

function Empty() {
  return (
    <p className="flex h-64 items-center justify-center text-sm text-zinc-500">
      조건에 맞는 책이 없습니다
    </p>
  );
}
