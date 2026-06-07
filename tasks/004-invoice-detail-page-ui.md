# Task 004: 견적서 상세 페이지 UI 완성 (더미 데이터)

> **Phase 2: UI/UX 완성 (더미 데이터 활용)**
> 관련 기능: F002, F011 (+ F003, F005 버튼 배치만, 동작은 Phase 3)
> 선행: Task 003 (공통 컴포넌트·더미 데이터·포맷 유틸·헤더)

## 고수준 명세

견적서 상세 페이지(`/invoice/[id]`)의 전체 UI를 더미 데이터로 완성한다.
공급자/클라이언트 정보, 품목 테이블, 총액 합계, 메타 정보(견적 번호/작성일/유효기간/상태 배지)를
렌더링하고, PDF 다운로드/링크 복사 버튼을 배치한다(동작은 Phase 3).
서버 컴포넌트로 더미 데이터를 조회하며, 미존재 ID는 `notFound()`로 처리한다.
(비고란은 `Invoice` 타입에 해당 필드가 없어 본 작업에서 제외한다.)

> **데이터 모델 기준**: 부가세 미적용 — 합계 영역은 `총액(total)`만 표시한다(소계/부가세 행 없음).
> 클라이언트 정보는 `name` 단일 필드만 표시한다. 공급자 정보는 환경변수 주입값(더미)을 사용한다.

## 관련 파일

### 신규 생성

- `src/components/invoice/invoice-meta.tsx` — 견적 번호/작성일/유효기간/상태 배지 메타 영역 (F011)
- `src/components/invoice/supplier-section.tsx` — 공급자 정보 섹션 (상호/사업자번호/주소/담당자) (F002)
- `src/components/invoice/client-section.tsx` — 클라이언트 정보 섹션 (클라이언트명) (F002)
- `src/components/invoice/item-table.tsx` — 품목 테이블 (품명/수량/단가/금액) (F002)
- `src/components/invoice/invoice-summary-total.tsx` — 총액 합계 영역 (부가세 미적용) (F002)
- `src/components/invoice/invoice-actions.tsx` — PDF 다운로드/링크 복사 버튼 영역 (UI만, `'use client'`) (F003, F005)
- `src/components/invoice/invoice-detail.tsx` — 위 섹션을 조합한 상세 뷰 컨테이너

### 수정

- `src/app/invoice/[id]/page.tsx` — 더미 데이터 조회 + `notFound()` + `InvoiceDetail` 렌더링, `generateMetadata` 보강
- `src/app/invoice/[id]/loading.tsx` — 상세 페이지 스켈레톤 정비

### 참조

- `src/lib/types/invoice.ts`, `src/lib/format.ts`, `src/lib/mock/invoice.ts`
- `src/components/invoice/status-badge.tsx`, `src/components/ui/{table,card,button,separator}.tsx`

## 수락 기준

- [x] 공급자 정보 섹션이 상호/사업자번호/주소/담당자명/이메일을 표시 (F002)
- [x] 클라이언트 정보 섹션이 클라이언트명을 표시 (F002)
- [x] 품목 테이블이 품명/수량/단가/금액 컬럼을 표시하고 금액이 통화 포맷으로 정렬됨 (F002)
- [x] 합계 영역이 총액(부가세 미적용)을 강조 표시하며, 품목 금액 합계와 일치 (F002)
- [x] 메타 영역이 견적 번호/작성일/유효기간/상태 배지를 표시 (F011)
- [ ] 비고란 영역 — 보류: `Invoice` 타입에 비고(remarks) 필드가 없어 미구현 (데이터 모델 보강 시 추가)
- [x] PDF 다운로드/링크 복사 버튼이 배치됨 (클릭 동작은 Phase 3, 현재 비활성/placeholder)
- [x] 미존재 ID 접속 시 `notFound()`로 not-found 화면 표시
- [x] 모바일(375px)/데스크톱(1280px) 반응형 레이아웃이 모두 정상
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. `invoice-meta` / `supplier-section` / `client-section` 섹션 컴포넌트 구현
- [x] 2. `item-table` 품목 테이블 구현 (shadcn table, 금액/단가 우측 정렬·통화 포맷)
- [x] 3. `invoice-summary-total` 총액 합계 영역 구현 (부가세 행 없음)
- [x] 4. `invoice-actions` 버튼 영역 배치 (UI만, `.no-print` 적용)
- [x] 5. `invoice-detail` 조합 컨테이너 구현 (반응형 레이아웃)
- [x] 6. `page.tsx`에서 `getMockInvoice` 조회 + `notFound()` 분기 + 렌더링, `generateMetadata` 보강
- [x] 7. `loading.tsx` 스켈레톤 정비, `npm run check-all` / `npm run build`
- [x] 8. Playwright MCP 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [x] 유효한 더미 ID 접속 시 공급자/클라이언트/품목/합계/메타/비고 전 섹션이 렌더링되는지 확인
- [x] 품목 금액 합계와 총액 표시값이 일치하는지(수치 정합성) 확인
- [x] 상태 배지가 더미 견적 상태에 맞게 표시되는지 확인

### 실패·엣지 케이스

- [x] 미존재 ID 접속 시 not-found 화면이 표시되는지 확인
- [x] 빈 품목 목록 더미 견적에서 테이블/합계가 깨지지 않는지 확인
- [~] 비고 없는 더미 견적 레이아웃 — 비고 필드 미존재로 해당 없음(N/A)

### 사용자 플로우 (E2E) / 반응형

- [x] 모바일(375px)·데스크톱(1280px) 뷰포트 각각 스크린샷 검증
- [x] PDF/링크 복사 버튼이 노출되며 화면에 배치되어 있는지 확인 (동작 검증은 Phase 3)

## 변경 사항 요약

- **신규**: `invoice-meta`(견적번호/작성일/유효기간/상태배지, 만료 시 "만료됨" 표기), `supplier-section`(상호/사업자번호/주소/담당자명/이메일), `client-section`(클라이언트명), `item-table`(품명/수량/단가/금액, 우측정렬·통화포맷, 빈 목록 "품목이 없습니다." 행), `invoice-summary-total`(총액만, 부가세 행 없음), `invoice-actions`(PDF/링크복사 버튼, `'use client'`·`.no-print`·플레이스홀더), `invoice-detail`(조합 컨테이너, `Container size="md"`·`.print-area`, 공급자/클라이언트 `md:grid-cols-2`)
- **수정**: `src/app/invoice/[id]/page.tsx`(`getMockInvoice` 조회 + `notFound()` + `generateMetadata` 보강), `src/app/invoice/[id]/loading.tsx`(부가세 행 제거·총액 스켈레톤 정비)
- **검증(Playwright MCP)**: 정상(inv-2026-001) 전 섹션 렌더링 및 **총액 ₩5,450,000 = 품목 합계 정합성** 확인, 만료(inv-2026-005) "만료됨" 표기, 빈 품목(inv-2026-004) ₩0·안내행, 미존재 ID → not-found, 모바일/데스크톱 반응형 스크린샷, PDF/복사 버튼 배치 확인. 콘솔 오류 0건.
- **보류**: 비고란은 `Invoice` 타입에 비고(remarks) 필드가 없어 미구현 — 데이터 모델 보강 시 추가.
- `npm run check-all` / `npm run build` 통과.
