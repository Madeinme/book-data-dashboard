import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/public";

export type Rating = 1 | 2 | 3 | 4 | 5;

export type Book = {
  id: number;
  title: string;
  price: number; // GBP
  rating: Rating;
  url: string;
};

/**
 * Loads every book once on the server. The result is cached for hours and tagged
 * "books", so `revalidateTag('books')` can refresh it after the data changes.
 */
export async function getBooks(): Promise<Book[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("books");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("books")
    .select("id, title, price_value, rating, detail_url")
    .order("id");

  if (error) {
    throw new Error(`books 조회 실패: ${error.message}`);
  }

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    // numeric columns can arrive as strings from PostgREST; normalize to number
    price: Number(row.price_value),
    rating: row.rating as Rating,
    url: row.detail_url,
  }));
}
