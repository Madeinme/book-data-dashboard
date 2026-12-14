import type { Book, Rating } from "./books";

export const RATINGS: Rating[] = [1, 2, 3, 4, 5];

export type Filters = {
  ratings: Rating[];
  priceMin: number;
  priceMax: number;
};

export type SortKey = "title" | "price" | "rating";
export type SortDir = "asc" | "desc";

export function priceBounds(books: Book[]) {
  if (books.length === 0) return { min: 0, max: 0 };
  const prices = books.map((b) => b.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function applyFilters(books: Book[], f: Filters): Book[] {
  const lo = Math.min(f.priceMin, f.priceMax);
  const hi = Math.max(f.priceMin, f.priceMax);
  return books.filter(
    (b) => f.ratings.includes(b.rating) && b.price >= lo && b.price <= hi,
  );
}

export function kpis(books: Book[]) {
  const count = books.length;
  if (count === 0) return { count, avgPrice: null, avgRating: null };
  const sum = (xs: number[]) => xs.reduce((a, x) => a + x, 0);
  return {
    count,
    avgPrice: sum(books.map((b) => b.price)) / count,
    avgRating: sum(books.map((b) => b.rating)) / count,
  };
}

export function ratingCounts(books: Book[]) {
  return RATINGS.map((rating) => ({
    rating,
    label: `${rating}★`,
    count: books.filter((b) => b.rating === rating).length,
  }));
}

/** £10-wide buckets covering the full data range, e.g. £10–20 … £50–60. */
export function priceHistogram(books: Book[], bounds: { min: number; max: number }) {
  const step = 10;
  const start = Math.floor(bounds.min / step) * step;
  const end = Math.max(start + step, Math.ceil(bounds.max / step) * step);
  const buckets = [];
  for (let lo = start; lo < end; lo += step) {
    const hi = lo + step;
    const last = hi >= end;
    buckets.push({
      label: `£${lo}–${hi}`,
      count: books.filter((b) => b.price >= lo && (last ? b.price <= hi : b.price < hi)).length,
    });
  }
  return buckets;
}

export function sortBooks(books: Book[], key: SortKey, dir: SortDir): Book[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...books].sort((a, b) => {
    const primary =
      key === "title" ? a.title.localeCompare(b.title) : a[key] - b[key];
    return primary !== 0 ? primary * sign : a.title.localeCompare(b.title);
  });
}

export const formatGBP = (n: number) => `£${n.toFixed(2)}`;
