# Task 003: 견적서 공통 컴포넌트 및 더미 데이터 구축

> **Phase 2: UI/UX 완성 (더미 데이터 활용)** · 우선순위
> 관련 기능: F002, F004, F011 (공통 표현 레이어)

## 고수준 명세

견적서 상세/목록 페이지(Task 004, 005)가 공통으로 사용할 표현 레이어를 구축한다.
누락된 shadcn/ui 컴포넌트를 추가하고, 상태 배지·금액 포맷 유틸 등 도메인 공통 컴포넌트를 구현하며,
실데이터 연동(Phase 3) 전까지 UI를 검증할 수 있는 더미 데이터/목 생성 유틸을 작성한다.
또한 인쇄(PDF)용 스타일 베이스와 전 페이지 공통 헤더를 확립한다.

> **데이터 모델 기준 (중요)**: 부가세는 적용하지 않으며 `Invoice.total`(품목 금액 합계)이 최종 총액이다.
> 클라이언트 정보는 `name` 단일 필드만 존재하고, 공급자 정보는 환경변수(`SUPPLIER_*`)에서 주입한다.
> (`src/lib/types/invoice.ts`, `docs/PRD.md` 데이터 모델 기준. ROADMAP 본문의 "부가세(10%)" 표기는 구 명세이므로 무시한다.)

## 관련 파일

### 신규 생성

- `src/lib/format.ts` — 금액(통화)/날짜 포맷 유틸 (`formatCurrency`, `formatDate`)
- `src/lib/mock/invoice.ts` — 더미 견적서/목록 데이터 및 조회 헬퍼 (`getMockInvoice`, `getMockInvoiceSummaries`)
- `src/components/invoice/status-badge.tsx` — 견적 상태 배지(StatusBadge)
- `src/components/layout/site-header.tsx` — 전 페이지 공통 헤더 (로고/제목 + 테마 토글)
- `src/components/ui/table.tsx` — shadcn `table` 컴포넌트 (CLI 추가)

### 수정

- `src/app/layout.tsx` — 공통 헤더(`SiteHeader`) 배치
- `src/app/globals.css` — 인쇄용(`@media print`) 스타일 베이스 추가
- `src/components/invoice/README.md` — 추가된 컴포넌트 반영

### 참조

- `src/lib/types/invoice.ts` — `Invoice`, `InvoiceSummary`, `InvoiceStatus`, `INVOICE_STATUS_LABELS`, `INVOICE_STATUS_BADGE_VARIANTS`
- `src/components/ui/badge.tsx`, `src/components/layout/container.tsx`, `src/components/theme-toggle.tsx`

## 수락 기준

- [x] shadcn `table` 컴포넌트가 `src/components/ui/table.tsx`에 추가됨
- [x] `formatCurrency`가 원화(₩) 형식으로 정수/0/음수/큰 금액을 올바르게 포맷 (예: `1234567` → `₩1,234,567`)
- [x] `formatDate`가 `Date`를 한국어 날짜 형식(예: `2026. 6. 7.`)으로 포맷
- [x] `StatusBadge`가 `InvoiceStatus`별로 라벨(대기/승인/거절)과 variant(secondary/default/destructive)를 정확히 표시
- [x] 더미 데이터가 `Invoice`/`InvoiceSummary` 타입과 정확히 일치하며, 빈 품목·만료 견적 등 엣지 케이스 샘플 포함
- [x] `getMockInvoice(id)`가 알려진 ID는 데이터를, 미존재 ID는 `null`(또는 undefined)을 반환
- [x] 공통 헤더가 모든 페이지 상단에 표시되고 테마 토글이 동작
- [x] `@media print` 적용 시 헤더/버튼 등 비인쇄 요소가 숨겨지는 기준 클래스(예: `.no-print`) 확립
- [x] `npm run check-all` 및 `npm run build` 통과

## 구현 단계

- [x] 1. shadcn `table` 컴포넌트 추가 (`npx shadcn@latest add table`)
- [x] 2. `src/lib/format.ts` 금액/날짜 포맷 유틸 구현 (`Intl.NumberFormat`/`Intl.DateTimeFormat`, ko-KR)
- [x] 3. `src/components/invoice/status-badge.tsx` 상태 배지 구현 (타입 상수 재사용)
- [x] 4. `src/lib/mock/invoice.ts` 더미 데이터 및 조회 헬퍼 작성 (정상/빈 품목/만료/다양한 상태 샘플)
- [x] 5. `src/components/layout/site-header.tsx` 공통 헤더 구현 후 `layout.tsx`에 배치
- [x] 6. `globals.css`에 인쇄용 스타일 베이스(`@media print`, `.no-print`) 추가
- [x] 7. `README.md` 갱신 및 `npm run check-all` / `npm run build` 검증
- [x] 8. Playwright MCP 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

> 공통 컴포넌트는 임시 검증 페이지 또는 Task 004/005 페이지에 더미 데이터를 연결해 렌더링 결과를 검증한다.

### 정상 케이스

- [x] `StatusBadge`가 대기/승인/거절 각 상태에 맞는 라벨·색상으로 렌더링되는지 스크린샷 검증
- [x] `formatCurrency` 결과가 화면에 `₩1,234,567` 형식으로 정확히 표시되는지 확인
- [x] 공통 헤더가 노출되고 테마 토글 클릭 시 다크/라이트 전환되는지 확인

### 실패·엣지 케이스

- [x] 금액 `0`/음수/큰 값(예: 10억 이상) 포맷 결과가 깨지지 않는지 경계값 검증
- [x] 빈 품목 목록을 가진 더미 견적이 오류 없이 처리되는지 확인
- [x] 미존재 ID로 `getMockInvoice` 호출 시 null 반환 동작 확인 (단위 검증/콘솔)

## 변경 사항 요약

- **신규**: `src/lib/format.ts`(`formatCurrency`/`formatDate`/`isExpired`), `src/lib/mock/invoice.ts`(`getMockInvoice`/`getMockInvoiceSummaries`/`MOCK_INVOICES` — 정상·빈 품목·만료·대기/승인/거절 샘플 5건), `src/components/invoice/status-badge.tsx`(`StatusBadge`), `src/components/layout/site-header.tsx`(`SiteHeader`, `.no-print` sticky 헤더 + 테마 토글), `src/components/ui/table.tsx`(shadcn CLI 추가)
- **수정**: `src/app/layout.tsx`(`SiteHeader` 배치), `src/app/globals.css`(`@media print` + `.no-print`/`.print-area`/`.print-avoid-break` 인쇄 스타일 베이스)
- **검증(Playwright MCP)**: 통화 포맷 `₩1,234,567`/`₩0`, 날짜 `2026. 5. 20.`, 상태 배지 색상(대기=secondary/승인=default/거절=destructive) 정상. 헤더·테마 토글 노출 확인. 콘솔 오류 0건.
- `npm run check-all` / `npm run build` 통과.
- ui-markup-specialist 에이전트가 마크업 컴포넌트, 메인 에이전트가 포맷/더미/페이지 와이어링·테스트 담당.
