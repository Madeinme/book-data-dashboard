# Books 분석 대시보드

Supabase `public.books` 테이블(프로젝트 "Andrew start")을 읽어 가격·별점을 분석하는 Next.js 대시보드입니다. 설계는 [PLAN.md](PLAN.md)를 참고하세요.

## 실행

```bash
cp .env.example .env.local   # 값 채우기 (Supabase Dashboard > Project Settings > API Keys)
npm install
npm run dev                   # http://localhost:3000
```

| 환경변수 | 설명 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable 키 (`sb_publishable_…`). 브라우저에 노출돼도 되는 키이며 접근 범위는 RLS로 제한됨 |

## 구조

- `lib/supabase/public.ts` — 쿠키 없는 Supabase 클라이언트 (로그인 없는 공개 조회용)
- `lib/supabase/database.types.ts` — Supabase에서 생성한 DB 타입
- `lib/books.ts` — `getBooks()`: `'use cache'` + `cacheLife('hours')` + `cacheTag('books')`
- `lib/stats.ts` — 필터·집계·정렬 순수 함수
- `components/` — 필터 바, KPI 카드, 차트 2개(Recharts), Top 10 표

데이터를 바꾼 뒤 즉시 반영하려면 서버 액션/라우트에서 `revalidateTag('books')`를 호출하세요.
로그인 기능을 추가할 때는 Supabase 공식 가이드대로 `@supabase/ssr` 기반 `server.ts`/`client.ts`/`proxy.ts`를 추가합니다.
