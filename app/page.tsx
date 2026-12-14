import { getBooks } from "@/lib/books";
import Dashboard from "@/components/Dashboard";

export default async function Home() {
  const books = await getBooks();

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Books 분석 대시보드</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Supabase <code className="font-mono">public.books</code> · {books.length}권 · 출처
          books.toscrape.com
        </p>
      </header>
      <Dashboard books={books} />
    </main>
  );
}
