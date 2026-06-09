# Task 005-1: UI/UX 개선 (컨테이너 폭 통일 · 미니멀 리디자인)

> **Phase 2: UI/UX 완성 (더미 데이터 활용)** · 후속 폴리시
> 선행: Task 003~005 (UI 골격 완료)
> 데이터/로직 변경 없음 — 순수 레이아웃·스타일링 개선

## 고수준 명세

Phase 2에서 완성한 화면을 두 가지 축으로 다듬는다.

1. **컨테이너 폭 일관화**: 헤더·목록·상세·오류 화면의 콘텐츠 폭을 **`md`(max-w-5xl, 1024px)** 단일 기준으로 통일하여, 페이지 이동 시 본문 폭이 튀거나 헤더와 본문 좌우 정렬이 어긋나지 않게 한다.
2. **미니멀·세련 리디자인**: 무채색(zinc/팔랫) 팔레트를 유지한 채 여백·타이포 위계·카드·hover/transition·포커스 상태를 정돈해 깔끔하고 전문적인 견적서 문서 느낌으로 끌어올린다.

> **디자인 방향(확정)**: md(1024) 폭 통일 · 미니멀/세련 · 브랜드 액센트 미도입(무채색 유지) · shadcn new-york 테마 유지.

## 현황(문제점)

- 컨테이너 폭 불일치: 헤더 `lg`(1280) / 목록 `lg`(1280) / 상세 `md`(1024) / 오류 Container 없음
  - 목록→상세 이동 시 본문 폭 1280→1024로 변동, 헤더(1280)와 상세 본문(1024) 좌우 정렬 어긋남
- 카드 스타일 혼재: `Card` 기반(공급자/클라이언트/품목) vs 커스텀 `rounded-xl border shadow-sm`(총액 요약)
- hover/transition·focus-visible 상태가 일부 요소에만 적용되어 일관성 부족

## 관련 파일 (수정 위주, 신규 없음 원칙)

- `src/components/layout/container.tsx` — 기본 size 정책 점검(필요 시 `default='md'`로 변경 또는 사용처에서 명시)
- `src/components/layout/site-header.tsx` — 헤더 Container 폭을 `md`로 통일
- `src/app/invoices/page.tsx` — 목록 Container 폭을 `md`로 통일, 제목/설명 영역 타이포 정돈
- `src/components/invoice/invoice-detail.tsx` — 상세 레이아웃 간격/구분선/그리드 리듬 정돈 (이미 `md`)
- `src/app/error.tsx` / `src/app/not-found.tsx` — `Container size="md"`로 폭 정렬, 세로 중앙 정렬 유지
- `src/components/invoice/invoice-list.tsx` — 테이블 헤더(소문자 대비/트래킹), 행 hover/transition·구분선, 모바일 카드 간격·그림자 정돈
- `src/components/invoice/item-table.tsx` — 헤더/셀 패딩·정렬·행 구분 리듬 정돈, 카드 스타일 통일
- `src/components/invoice/invoice-summary-total.tsx` — 카드 스타일을 다른 섹션과 통일(혼재 제거)
- `src/components/invoice/{invoice-meta,supplier-section,client-section,invoice-actions,status-badge,error-state,invoice-list-empty}.tsx` — 여백·아이콘 크기·타이포·hover/focus 일관화
- `src/app/invoice/[id]/loading.tsx` · `src/app/invoices/loading.tsx` — 스켈레톤을 통일된 폭/레이아웃에 맞게 정합
- `src/app/globals.css` — 필요 시 타이포 기본값(폰트 피처/렌더링)·포커스 링 등 미세 토큰 보강 (인쇄 스타일 영향 없음)

## 수락 기준

- [x] 헤더·목록·상세·오류 화면의 콘텐츠 폭이 모두 `md`(1024px)로 동일하며 좌우 패딩 정렬이 일치
- [x] 목록→상세 이동 시 본문 폭이 변하지 않음(레이아웃 시프트 없음)
- [x] 모든 섹션 카드가 동일한 라운드/보더/그림자/패딩 규칙을 따름(총액 요약 포함 혼재 제거)
- [x] 목록 행·링크·버튼에 일관된 hover/transition 및 `focus-visible` 상태 적용
- [x] 타이포 위계(제목/라벨/본문/수치)가 일관되고 수치는 `tabular-nums` 유지
- [x] 다크/라이트 모드 모두에서 대비·가독성 양호
- [x] 데이터/로직·도메인 타입 변경 없음, 기능 회귀 없음(빈 품목/만료/notFound 등 기존 동작 유지)
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. 컨테이너 폭 통일 — `container.tsx` 정책 결정 후 header/list/error/not-found를 `md`로 정렬
- [x] 2. 카드 스타일 단일화 — 총액 요약을 포함한 모든 섹션 카드의 라운드/보더/그림자/패딩 통일
- [x] 3. 목록 리디자인 — 테이블 헤더/행 hover·구분선·간격, 모바일 카드 간격·그림자 정돈
- [x] 4. 상세 리디자인 — 메타/액션 헤더, 섹션 간 간격·구분선, 그리드 리듬 정돈
- [x] 5. 공통 상태/요소 — 빈 목록·오류 상태, 배지·아이콘·버튼·링크 hover/focus 일관화
- [x] 6. 스켈레톤 정합 — 로딩 스켈레톤을 통일 폭/레이아웃에 맞춤
- [x] 7. 다크모드·접근성(포커스/대비) 점검, `npm run check-all` / `npm run build`
- [x] 8. Playwright MCP 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

### 레이아웃 일관성

- [x] 헤더·목록·상세·오류 화면의 콘텐츠 좌우 경계(x좌표)가 동일한지 스냅샷/박스로 확인
- [x] 목록→상세 네비게이션 전후 본문 폭이 동일(레이아웃 시프트 없음)한지 확인

### 시각 품질 (정상)

- [x] 데스크톱(1280)·모바일(375)에서 목록/상세 스크린샷으로 카드·간격·정렬 일관성 검증
- [x] 라이트/다크 모드 각각 스크린샷으로 대비·가독성 검증

### 회귀 (엣지)

- [x] 빈 품목(inv-2026-004)·만료(inv-2026-005)·미존재 ID(notFound) 화면이 정상 동작·표시되는지 확인
- [x] 콘솔 오류 0건 확인

## 변경 사항 요약

- **컨테이너 폭 md(1024) 통일**: `site-header`·`invoice-detail`(유지)을 `size="md"`로, `invoices/page`·`invoices/loading`을 `lg→md`로, `error`/`not-found`를 `Container size="md"`로 래핑(`container.tsx` 기본값은 미변경). 헤더·목록·상세·오류의 콘텐츠 좌측 경계가 동일하게 정렬되고 목록→상세 레이아웃 시프트 제거.
- **카드 스타일 단일화**: `invoice-summary-total`을 커스텀 `div`(`rounded-xl border shadow-sm`)에서 `Card`/`CardContent` 기반으로 변경해 전 섹션 카드 규칙(`rounded-xl border shadow-sm bg-card`, `CardContent px-6`) 통일, 불필요한 내부 `Separator` 제거.
- **목록·테이블 리디자인**: 테이블 헤더 `text-xs uppercase tracking-wide text-muted-foreground`, 행 `transition-colors hover:bg-muted/50`, 모바일 카드 간격(`space-y-4`)·패딩(`p-5`)·`hover:shadow-md`, 작성일 `tabular-nums` 추가.
- **상세 리듬**: 섹션 간격 `space-y-6 py-6 → space-y-8 py-8`, 메타+액션 정렬 `items-center`.
- **일관화**: 링크/버튼 `focus-visible` 링, 아이콘 크기, 라벨 간격(`supplier-section` `py-2`), 만료 배지 `text-xs` 등.
- **검증(Playwright MCP)**: 4개 화면 폭/정렬 동일, 목록↔상세 시프트 없음, 데스크톱·모바일·라이트·다크 스크린샷, 회귀(빈 품목/만료/notFound) 정상, 콘솔 오류 0건.
- **데이터/로직/도메인 타입 무변경**, `npm run check-all` / `npm run build` 통과.
- 작업 분담: `src/components/*`는 ui-markup-specialist 에이전트, `src/app/*` 폭 통일·스켈레톤·테스트는 메인 에이전트.
