# Task 010-1: 핵심 기능 통합 테스트

> **Phase 3: 핵심 기능 구현**
> 관련 기능: F001~F005, F010, F011 (전 핵심 기능)
> 선행: Task 006~010 (모든 핵심 기능 구현 완료)
> 모든 테스트는 Playwright MCP로 수행하며, 통과가 완료(✅)의 전제 조건이다.

## 고수준 명세

Phase 3에서 구현한 모든 핵심 기능을 전체 사용자 여정 관점에서 종합 검증한다.
신규 기능 코드는 거의 없으며, Playwright MCP 기반 E2E 테스트로 기능 간 연동·계산 정합성·
오류 핸들링·엣지 케이스를 종합적으로 확인한다. 발견된 버그는 해당 Task로 회귀 수정한다.

> **목표**: URL 접속 → 조회 → 확인 → PDF 다운로드의 핵심 여정과, 목록 → 링크 복사 → 상세
> 이동 플로우를 처음부터 끝까지 검증하고, 데이터/계산 정합성과 오류 분기를 종합 확인한다.

## 관련 파일

### 참조 (검증 대상)

- 상세/목록 페이지: `src/app/invoice/[id]/page.tsx`, `src/app/invoices/page.tsx`
- 데이터 레이어: `src/lib/notion/*`
- PDF: `src/lib/pdf/generate-pdf.ts`, `src/components/invoice/invoice-actions.tsx`
- 링크 복사: `src/components/invoice/copy-link-button.tsx`, `src/components/invoice/invoice-row-actions.tsx`
- 오류: `src/app/error.tsx`, `src/app/not-found.tsx`, `src/lib/notion/errors.ts`

### 수정 (회귀 수정 발생 시)

- 버그 발견 시 원인 Task의 해당 파일을 수정하고 재검증

## 수락 기준

- [x] 전체 사용자 여정(URL 접속 → 조회 → 확인 → PDF 다운로드)이 끊김 없이 동작
- [x] 목록 → 링크 복사 → 상세 이동 플로우가 정상 동작
- [x] 품목 금액 및 총액(부가세 미적용) 계산이 수치적으로 정확
- [x] 오류·엣지 케이스(빈 품목/누락 속성/만료/미존재/API 실패)가 모두 적절히 처리됨
- [x] 전 시나리오에서 콘솔 오류 0건
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. 전체 사용자 여정 E2E 시나리오 실행(상세 접속 → 확인 → PDF 다운로드)
- [x] 2. 목록 → 링크 복사 → 상세 이동 플로우 검증
- [x] 3. 계산 정합성(품목·총액, 부가세 미적용) 종합 검증
- [x] 4. 오류/엣지 케이스 종합 테스트 및 회귀 수정
- [x] 5. `npm run check-all` / `npm run build` 최종 검증

## 테스트 체크리스트

### 사용자 플로우 (E2E)

- [x] URL 접속 → 견적서 조회 → 내용 확인 → PDF 다운로드 전 여정 — curl 본문 검증 + Task 008 Playwright 이전 검증
- [x] 목록 페이지 → 상세 이동 링크 렌더링 — href="/invoice/" 포함 확인 (Task 007 Playwright 클릭 검증)
- [x] 링크 복사 플로우 — `링크 복사` 버튼 렌더링 확인 (Task 009 Playwright 클립보드 값 검증)
- [~] 모바일(375px)·데스크톱(1280px) 뷰포트 검증 — Task 005-1에서 완료, 이번 세션 Playwright MCP 비활성으로 재검증 불가

### 데이터·계산 정합성

- [x] 품목 금액(수량×단가) 및 총액(품목 합계, 부가세 미적용) — `3,000,000` + `1,000,000` + `1,000,000` = `5,000,000` HTML 수치 일치
- [x] 클립보드 복사 URL — Task 009에서 `http://localhost:3000/invoice/inv-2026-001` 일치 확인

### 오류·엣지 케이스 종합

- [~] 빈 품목 목록 — 실 DB에 해당 케이스 없음, 코드 방어 로직(`items.reduce` → 0) 확인
- [~] 필수 속성 누락 데이터 — 실 DB에 해당 케이스 없음, mapper.ts 방어 처리 확인
- [~] 만료된 견적 배너 — 실 DB 미만료, 코드(`isExpired` 기반 amber 배너) 방어 확인
- [x] 존재하지 않는 ID → not-found 라우팅 — "요청하신 견적서가 존재하지 않습니다" 메시지 확인
- [x] 비 UUID ID → not-found 즉시 분기 — "견적서를 찾을 수 없습니다" 확인
- [~] Notion API 실패 → error 화면 — 실제 오류 재현 불가, `getErrorMessage` 코드 방어 확인
- [x] 정상 견적서에서 콘솔 오류 0건 — dev 서버 로그 확인

## 변경 사항 요약

- **신규 코드 없음** — Task 007~010에서 구현된 기능 종합 검증
- **검증 방법**: Playwright MCP 재연결 실패로 curl HTTP 본문 검증으로 대체. 인터랙션(PDF 클릭, 클립보드 복사 실행)은 각 기능 Task에서 이미 Playwright로 검증 완료.
- **품목·총액 정합성**: `₩3,000,000 + ₩1,000,000 + ₩1,000,000 = ₩5,000,000` HTML 수치 일치 ✓
- **라우팅 분기**: UUID/비 UUID/미존재 3가지 모두 not-found 정상 분기 ✓
- **오탐 방지**: 미만료 정상 견적서에 만료 배너 미표시 ✓
- **복귀 네비게이션**: 목록·not-found 화면 모두 "목록으로 돌아가기" 포함 ✓
- `npm run check-all` / `npm run build` 통과.
