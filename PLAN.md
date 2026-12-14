# Books 대시보드 구현 계획

## 1. 목표
Supabase `public.books` 테이블(100권)을 읽어 가격·별점 현황을 한 화면에서 보는 Next.js 대시보드.

- **데이터 원본**: Supabase 프로젝트 `Andrew start` (`cqibumetkznijqdetlor`) → `public.books`
- **접근 방식**: 공개 읽기 RLS 정책이 있으므로 **anon(publishable) 키**로 `select`만 수행. 쓰기 없음.
- **사용 컬럼**: `id`, `title`, `price_value`(numeric, £), `rating`(1~5), `detail_url`
  - `currency`는 전부 GBP, `scraped_at`은 적재 시각 하나뿐, `source_page`는 이번 범위에서 미사용.

## 2. 확정된 요구사항 (질문 5개 답변)

| 항목 | 결정 |
|---|---|
| 핵심 지표 (KPI 카드) | 총 권수, 평균 가격, 평균 별점 |
| 차트 | ① 별점별 권수 막대 차트 ② 가격 분포 히스토그램 (£10 구간) |
| Top 목록 | 정렬 가능한 Top 10 표 (기본: 가격 높은 순 / 제목·가격·별점 헤더 클릭으로 정렬 전환) |
| 필터 | 별점 선택(1~5 토글), 가격 범위(최소~최대) |
| 기술 구성 | Next.js App Router + TypeScript + Tailwind CSS + Recharts |

필터는 KPI·차트·Top 10에 **모두 동시에** 적용된다.

## 3. 아키텍처

```
[Server Component] app/page.tsx
   └─ lib/books.ts: getBooks()  ── Supabase(anon) select * from books (100행, 1회)
         │  revalidate = 3600 (1시간 캐시)
         ▼
[Client Component] components/Dashboard.tsx  ← books[] props
   ├─ 필터 상태 (useState): ratings:Set<1..5>, priceMin, priceMax
   ├─ filtered = useMemo(books → 필터 적용)
   ├─ lib/stats.ts (순수 함수): kpis(), ratingCounts(), priceHistogram(), sortTop()
   ├─ <FilterBar/>       별점 토글 + 가격 범위 입력/슬라이더 + 초기화
   ├─ <KpiCards/>        총 권수 · 평균 가격 · 평균 별점
   ├─ <RatingBarChart/>  Recharts BarChart (x: 1★~5★, y: 권수)
   ├─ <PriceHistogram/>  Recharts BarChart (x: £10–20 … £50–60, y: 권수)
   └─ <TopBooksTable/>   상위 10행, 헤더 클릭 정렬, 제목 → detail_url 새 탭 링크
```

데이터가 100행으로 작아 **한 번 받아서 클라이언트에서 집계**한다. 데이터가 수천 행 이상으로 커지면 Supabase 뷰/RPC 집계로 바꾼다(범위 밖).

## 4. 파일 구조

```
books dash/
├─ .env.local                 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (git 제외)
├─ .env.example               키 이름만
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx                서버에서 getBooks() → <Dashboard books=…/>
│  ├─ loading.tsx             스켈레톤
│  └─ error.tsx               조회 실패 메시지 + 다시 시도
├─ components/
│  ├─ Dashboard.tsx           'use client', 필터 상태와 파생 데이터
│  ├─ FilterBar.tsx
│  ├─ KpiCards.tsx
│  ├─ RatingBarChart.tsx
│  ├─ PriceHistogram.tsx
│  └─ TopBooksTable.tsx
└─ lib/
   ├─ supabase.ts             createClient(anon)
   ├─ books.ts                Book 타입 + getBooks()
   └─ stats.ts                집계·정렬 순수 함수
```

## 5. 세부 사양

**타입**
```ts
type Book = { id: number; title: string; price: number; rating: 1|2|3|4|5; url: string };
```
`price_value`는 Postgres numeric이라 문자열로 올 수 있으므로 `Number()`로 변환한다.

**KPI**
- 총 권수: `filtered.length` (전체 100 대비로도 표시, 예: `42 / 100`)
- 평균 가격: `£xx.xx` (소수 둘째 자리)
- 평균 별점: `x.x ★`
- 필터 결과가 0건이면 KPI는 `–`로, 차트·표는 "조건에 맞는 책이 없습니다"로 표시한다.

**차트**
- 별점별 권수: 1~5★ 막대 5개를 항상 표시(0권이어도 표시). 필터에서 빠진 별점은 흐리게 표시.
- 가격 히스토그램: £10 구간 `[10,20) [20,30) [30,40) [40,50) [50,60]` 5개.
- 공통: 막대 위 툴팁에 권수를 표시하고, 단일 색 계열을 쓴다.

**Top 10 표**
- 컬럼: 순위, 제목(상세 페이지 링크, 긴 제목은 말줄임 + title 속성), 가격, 별점(★ 표시)
- 정렬: 기본은 가격 내림차순. 같은 헤더를 다시 누르면 오름/내림이 전환된다. 동점이면 제목 오름차순.

**필터**
- 별점: 1~5 토글 버튼, 기본 전체 선택, 최소 1개는 선택된 상태 유지.
- 가격 범위: 최소/최대 숫자 입력 (기본값은 데이터의 min/max = £10.16~£58.11). 최소 > 최대면 값을 서로 바꿔 적용.
- "필터 초기화" 버튼.

**레이아웃 (Tailwind)**
- 데스크톱: 상단 필터 바 → KPI 카드 3열 → 차트 2열 → Top 10 표 전체 폭
- 모바일(<768px): 모두 1열

## 6. 구현 단계

1. `create-next-app` (TypeScript, App Router, Tailwind, ESLint)로 `books dash`에 초기화하고 `@supabase/supabase-js`, `recharts`를 설치한다.
2. Supabase MCP로 프로젝트 URL과 publishable 키를 가져와 `.env.local`을 작성하고, `lib/supabase.ts`·`lib/books.ts`를 만든다.
3. `lib/stats.ts`에 집계 순수 함수를 작성한다. 원본 JSON 기준 기대값(100권, 평균 £34.56, 평균 별점 2.93)으로 검증한다.
4. `Dashboard` + `FilterBar` + `KpiCards`를 만든다.
5. 차트 2개를 만든다.
6. `TopBooksTable`(정렬·링크)을 만든다.
7. `loading.tsx`·`error.tsx`, 빈 결과 상태, 반응형 레이아웃을 다듬는다.
8. 검증: `npm run build` 통과, 개발 서버를 브라우저로 열어 필터 조합(예: 5★만, £10~20)마다 KPI·차트·표가 맞게 바뀌는지 확인한다.

## 7. 범위 밖 (이번에 하지 않음)
- 데이터 쓰기/수정, 로그인
- 날짜 추세 차트 (데이터에 날짜 정보 없음)
- 카테고리 분석 (데이터에 카테고리 없음)
- 배포 (Vercel 등)
