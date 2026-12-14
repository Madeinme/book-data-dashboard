"use client";

import { useMemo, useState } from "react";
import type { Book } from "@/lib/books";
import { formatGBP, sortBooks, type SortDir, type SortKey } from "@/lib/stats";

const COLUMNS: { key: SortKey; label: string; align: string }[] = [
  { key: "title", label: "제목", align: "w-full text-left" },
  { key: "price", label: "가격", align: "text-right" },
  { key: "rating", label: "별점", align: "text-right" },
];

export default function TopBooksTable({ books, limit = 10 }: { books: Book[]; limit?: number }) {
  const [key, setKey] = useState<SortKey>("price");
  const [dir, setDir] = useState<SortDir>("desc");

  const rows = useMemo(() => sortBooks(books, key, dir).slice(0, limit), [books, key, dir, limit]);

  const onSort = (k: SortKey) => {
    if (k === key) setDir(dir === "asc" ? "desc" : "asc");
    else {
      setKey(k);
      setDir(k === "title" ? "asc" : "desc");
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
            <th className="w-10 py-2 text-left font-medium">#</th>
            {COLUMNS.map((c) => {
              const active = c.key === key;
              return (
                <th
                  key={c.key}
                  className={`py-2 font-medium ${c.align}`}
                  aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
                >
                  <button
                    type="button"
                    onClick={() => onSort(c.key)}
                    className={`inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-100 ${
                      active ? "text-zinc-900 dark:text-zinc-100" : ""
                    }`}
                  >
                    {c.label}
                    <span className="w-3 text-xs">{active ? (dir === "asc" ? "▲" : "▼") : ""}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((b, i) => (
            <tr key={b.id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/60">
              <td className="py-2.5 pr-3 tabular-nums text-zinc-400">{i + 1}</td>
              <td className="max-w-0 py-2.5 pr-4">
                <a
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={b.title}
                  className="block truncate text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {b.title}
                </a>
              </td>
              <td className="py-2.5 pl-4 text-right whitespace-nowrap tabular-nums">{formatGBP(b.price)}</td>
              <td className="py-2.5 pl-4 text-right whitespace-nowrap text-amber-500">
                {"★".repeat(b.rating)}
                <span className="text-zinc-300 dark:text-zinc-700">{"★".repeat(5 - b.rating)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
