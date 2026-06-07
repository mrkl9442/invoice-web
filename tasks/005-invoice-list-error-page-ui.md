# Task 005: 견적서 목록 페이지 및 오류 페이지 UI 완성 (더미 데이터)

> **Phase 2: UI/UX 완성 (더미 데이터 활용)**
> 관련 기능: F004, F005 (목록), F010 (오류)
> 선행: Task 003 (공통 컴포넌트·더미 데이터), Task 004 (상세 페이지 — 네비게이션 대상)

## 고수준 명세

견적서 목록 페이지(`/invoices`)와 오류 안내 UI를 더미 데이터로 완성한다.
목록은 견적 번호/클라이언트명/금액/작성일/상태를 표시하고, 각 행에 링크 복사 버튼(UI만)과
상세 페이지 이동 네비게이션을 제공한다. 빈 목록/로딩 스켈레톤 상태와 오류 페이지(유형별 안내 메시지/오류 코드)
UI를 구현하고 전체 네비게이션 플로우(목록 → 상세)를 검증한다.

> **데이터 모델 기준**: 목록 행 금액은 `InvoiceSummary.total`(부가세 미적용)을 통화 포맷으로 표시한다.

## 관련 파일

### 신규 생성

- `src/components/invoice/invoice-list.tsx` — 목록 테이블/카드 (반응형: 데스크톱 테이블 / 모바일 카드) (F004)
- `src/components/invoice/invoice-row-actions.tsx` — 행별 링크 복사 버튼 (UI만, `'use client'`) (F005)
- `src/components/invoice/invoice-list-empty.tsx` — 빈 목록 상태 UI
- `src/components/invoice/error-state.tsx` — 오류 유형별 안내 메시지/오류 코드 표시 컴포넌트 (F010)

### 수정

- `src/app/invoices/page.tsx` — 더미 목록 조회 + `InvoiceList` 렌더링
- `src/app/invoices/loading.tsx` — 목록 로딩 스켈레톤 정비
- `src/app/error.tsx` — `ErrorState` 적용(유형별 메시지/오류 코드/복귀 네비게이션)
- `src/app/not-found.tsx` — `ErrorState` 적용(목록으로 복귀 링크 포함)

### 참조

- `src/lib/types/invoice.ts`(`InvoiceSummary`), `src/lib/format.ts`, `src/lib/mock/invoice.ts`
- `src/lib/url.ts`(`getInvoiceShareUrl`), `src/components/invoice/status-badge.tsx`
- `src/components/ui/{table,card,button,skeleton}.tsx`

## 수락 기준

- [x] 목록이 견적 번호/클라이언트명/금액/작성일/상태 컬럼을 표시 (F004)
- [x] 각 행 클릭 시 해당 상세 페이지(`/invoice/[id]`)로 이동 (F004)
- [x] 각 행에 링크 복사 버튼이 배치됨 (클릭 동작은 Phase 3, UI만) (F005)
- [x] 데스크톱은 테이블, 모바일은 카드 형태로 반응형 표시
- [x] 빈 목록 상태 UI가 표시됨 (더미 빈 배열 시나리오)
- [x] 로딩 스켈레톤이 목록 레이아웃에 맞게 표시됨
- [x] 오류 페이지가 유형별 안내 메시지와 오류 코드 텍스트를 표시 (F010)
- [x] not-found/error 화면에서 목록/홈으로 복귀하는 네비게이션 제공
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. `invoice-list` 목록 컴포넌트 구현 (데스크톱 테이블 / 모바일 카드 반응형)
- [x] 2. `invoice-row-actions` 행별 링크 복사 버튼 배치 (UI만)
- [x] 3. `invoice-list-empty` 빈 목록 상태 구현
- [x] 4. `page.tsx`에서 `getMockInvoiceSummaries` 조회 + 렌더링, `loading.tsx` 스켈레톤 정비
- [x] 5. `error-state` 컴포넌트 구현 후 `error.tsx` / `not-found.tsx`에 적용 (유형별 메시지·복귀 링크)
- [x] 6. `npm run check-all` / `npm run build` 검증
- [x] 7. Playwright MCP 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [x] `/invoices` 접속 시 더미 견적서 행들이 전 컬럼과 함께 렌더링되는지 확인
- [x] 금액이 통화 포맷, 작성일이 날짜 포맷, 상태가 배지로 표시되는지 확인

### 실패·엣지 케이스

- [x] 빈 목록 시나리오에서 빈 목록 안내 UI가 표시되는지 확인
- [x] 로딩 스켈레톤이 노출되는지 확인 (loading 상태)
- [x] 오류 화면에서 유형별 안내 메시지·오류 코드가 표시되는지 확인 (not-found 포함)

### 사용자 플로우 (E2E) / 반응형

- [x] 목록 행 클릭 → 상세 페이지(`/invoice/[id]`) 이동 네비게이션 검증
- [x] 오류/not-found 화면 → 목록 복귀 네비게이션 검증
- [x] 모바일(375px)·데스크톱(1280px) 뷰포트 각각 스크린샷 검증

## 변경 사항 요약

- **신규**: `invoice-list`(데스크톱 `hidden md:block` 테이블 / 모바일 `block md:hidden` 카드 이중 렌더링, 견적번호/클라이언트명/금액/작성일/상태/액션, 빈 배열 시 `InvoiceListEmpty`), `invoice-row-actions`(행별 링크복사 버튼, `'use client'`·`stopPropagation`), `invoice-list-empty`(빈 목록 안내), `error-state`(`ErrorState` — title/description/code/showHomeLink/action 슬롯, `role="alert"`)
- **수정**: `src/app/invoices/page.tsx`(`getMockInvoiceSummaries` 조회 + 목록 렌더링), `src/app/error.tsx`(`ErrorState` + 재시도 action), `src/app/not-found.tsx`(`ErrorState` code="404" + 목록 복귀 링크)
- **검증(Playwright MCP)**: 목록 5건 전 컬럼 렌더링·금액/날짜 포맷·상태 배지, 빈 항목(₩0) 표시, 데스크톱 테이블↔모바일 카드 반응형 전환, **카드 클릭 → 상세 이동 네비게이션**, 미존재 ID → not-found 화면(404 코드 + 목록 복귀 링크). 콘솔 오류 0건.
- `npm run check-all` / `npm run build` 통과.
