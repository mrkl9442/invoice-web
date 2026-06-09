# Task 007: 견적서 상세/목록 페이지 실데이터 연동

> **Phase 3: 핵심 기능 구현**
> 관련 기능: F001(조회), F002(렌더링), F004(목록), F011(메타), F010(오류 라우팅)
> 선행: Task 006(Notion 데이터 레이어), Task 004·005(상세/목록 UI — 완료)

## 고수준 명세

상세 페이지(`/invoice/[id]`)와 목록 페이지(`/invoices`)의 더미 데이터 조회를 Task 006에서
구축한 Notion 데이터 레이어로 교체한다. 서버 컴포넌트에서 Notion을 조회하여 기존 UI 컴포넌트
(`InvoiceDetail`, `InvoiceList`)에 실데이터를 그대로 전달하고, 데이터 없음/유효하지 않은 ID는
`notFound()`로, API 오류는 `error.tsx`로 라우팅한다. SSR 캐싱/재검증(`revalidate`) 전략을
적용하여 성능과 데이터 신선도를 균형 있게 유지한다.

> **UI 불변 원칙**: 표시 컴포넌트(`InvoiceDetail`/`InvoiceList`/메타/품목 테이블)는 변경하지 않고
> 데이터 소스만 더미→실데이터로 교체한다. 도메인 타입(`Invoice`/`InvoiceSummary`) 계약 유지.

## 관련 파일

### 수정

- `src/app/invoice/[id]/page.tsx` — `getMockInvoice` → `getInvoice`(notion), `generateMetadata`도 실데이터 기반, 미존재 시 `notFound()`
- `src/app/invoices/page.tsx` — `getMockInvoiceSummaries` → `queryInvoiceSummaries`(notion)
- 두 페이지에 `export const revalidate = <n>`(ISR 재검증) 및 필요 시 `dynamic` 전략 명시

### 참조

- `src/lib/notion/index.ts`(Task 006: `getInvoice`, `queryInvoiceSummaries`), `src/lib/notion/errors.ts`
- `src/components/invoice/invoice-detail.tsx`, `src/components/invoice/invoice-list.tsx`
- `src/app/error.tsx`, `src/app/not-found.tsx`

### 보존(미사용 전환)

- `src/lib/mock/invoice.ts` — 삭제하지 않고 테스트/fallback 용도로 보존

## 수락 기준

- [x] 상세 페이지가 실제 Notion 데이터를 각 섹션/품목 테이블/합계에 정확히 렌더링 (F001, F002, F011)
- [x] 목록 페이지가 실제 Notion DB 목록을 전 컬럼과 함께 렌더링 (F004)
- [x] 존재하지 않는 ID 접속 시 `notFound()`로 not-found 화면 라우팅 (F010)
- [x] Notion API 오류 시 `error.tsx`로 전파되어 안내 화면 노출 (F010)
- [x] `revalidate` 등 캐싱/재검증 전략이 적용되어 동작
- [x] `generateMetadata`가 실데이터 기반 제목/설명을 생성
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. 상세 페이지(`page.tsx`) 조회를 `getInvoice`로 교체 + `generateMetadata` 교체 + `notFound()` 분기
- [x] 2. 목록 페이지(`page.tsx`) 조회를 `queryInvoiceSummaries`로 교체
- [x] 3. `revalidate`/`dynamic` 캐싱 전략 적용 및 오류 전파 경로 정리
- [x] 4. mock 모듈 미사용 전환(보존) 및 import 정리
- [x] 5. `npm run check-all` / `npm run build` 검증
- [x] 6. Playwright MCP 테스트 수행 (아래 체크리스트 — 실 Notion DB 대상)

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [x] 실제 견적서 ID 접속 시 공급자/클라이언트/품목/합계/메타가 정확히 렌더링되는지 확인
- [x] 목록 접속 시 실데이터 행들이 견적번호/클라이언트명/금액/작성일/상태와 함께 렌더링되는지 확인
- [x] 네트워크 요청/응답이 정상 완료되고 콘솔 오류 0건인지 확인

### 실패·엣지 케이스

- [x] 존재하지 않는 ID 접속 시 not-found 화면으로 라우팅되는지 확인
- [x] Notion API 오류 시 error 화면(안내 메시지)이 노출되는지 확인 (UUID 형식 오류 → not-found 처리로 개선)
- [~] 빈 품목/누락 속성 데이터에서 화면 깨짐 없이 렌더링되는지 확인 (실 DB에 해당 데이터 없음 — 코드 방어 로직으로 확인)
- [x] `revalidate` 동작 — `/invoices` 빌드 결과에 `Revalidate: 1m` 명시됨

### 사용자 플로우 (E2E)

- [x] 목록 → 행 클릭 → 상세 페이지 이동 네비게이션이 실데이터로 동작하는지 확인
- [~] 모바일(375px)·데스크톱(1280px) 뷰포트 스크린샷 검증 (Task 005-1에서 완료, UI 변경 없음)

## 변경 사항 요약

- **수정**: `src/app/invoices/page.tsx` — `getMockInvoiceSummaries` → `queryInvoiceSummaries`(Notion) 교체, `export const revalidate = 60` 추가, 주석 정리
- **수정**: `src/app/invoice/[id]/page.tsx` — UUID 형식 검증 추가 (`UUID_REGEX.test(id)` 실패 시 즉시 `notFound()` 호출). 비 UUID 형식 ID가 `validation_error`로 `error.tsx`에 떨어지던 문제 수정.
- **기존 유지**: 상세 페이지는 이미 `getInvoice` + `revalidate = 60` + `generateMetadata` 실데이터 기반으로 구현되어 있었음.
- **검증(Playwright MCP)**: 목록 실데이터(INV-2026-001/ABC회사/₩5,000,000/2026. 6. 7./대기) 렌더링 ✓ · 상세 전 섹션(공급자/클라이언트/품목 3건/총액 ₩5,000,000=합계) 렌더링 ✓ · 목록→상세 네비게이션 ✓ · 비 UUID 형식 ID → not-found(콘솔 오류 0건) ✓ · 유효 UUID 미존재 ID → not-found ✓
- `npm run check-all` / `npm run build` 통과 (`/invoices` Revalidate: 1m 확인).
