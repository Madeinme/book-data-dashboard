"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const message = error instanceof globalThis.Error ? error.message : "알 수 없는 오류";

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col items-start gap-3 px-4 py-16 sm:px-6">
      <h1 className="text-xl font-semibold">데이터를 불러오지 못했습니다</h1>
      <p className="text-sm text-zinc-500">{message}</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
      >
        다시 시도
      </button>
    </main>
  );
}
