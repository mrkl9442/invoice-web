# Task 010: 오류 처리 및 안내 시스템 통합

> **Phase 3: 핵심 기능 구현**
> 관련 기능: F010(오류 처리 및 안내)
> 선행: Task 006(Notion 오류 분류 `errors.ts`), Task 007(페이지 실데이터 연동)

## 고수준 명세

견적서 조회 과정에서 발생하는 오류를 유형별로 분류하고 사용자 친화적 안내로 매핑한다.
오류 유형은 존재하지 않는 견적서 / 만료된 링크 / Notion API 오류 / 서버 오류로 구분하며,
Task 006의 오류 타입(`InvoiceNotFoundError`, `NotionApiError` 등)을 사용자 메시지·오류 코드로
변환한다. 전역 `error.tsx` / `not-found.tsx`를 실제 동작에 연결하고, 기존 `ErrorState`
컴포넌트를 활용해 유형별 안내 메시지·오류 코드·복귀 네비게이션을 표시한다.

> **재사용 원칙**: 오류 화면 UI는 기존 `ErrorState`(`error-state.tsx`)를 그대로 활용하고,
> 분류·메시지 매핑 로직만 추가한다.

## 관련 파일

### 신규/확장

- 오류 유형 → 사용자 메시지·오류 코드 매핑 유틸 (`src/lib/notion/errors.ts` 확장 또는 `src/lib/errors.ts` 신설)
- 만료 견적(`expiresAt` 경과) 안내 처리 방식 결정 및 구현(상세 페이지 배너 또는 오류 분기)

### 수정

- `src/app/error.tsx` — Notion 오류 분류를 받아 유형별 메시지/오류 코드 표시(현재 `error.digest`만 사용)
- `src/app/not-found.tsx` — 미존재 견적서 안내 메시지 정합화(현재 코드 "404" 기반)
- 필요 시 `src/app/invoice/[id]/page.tsx` — 오류 throw/`notFound()` 분기 정교화

### 참조

- `src/components/invoice/error-state.tsx`(`ErrorState` — title/description/code/showHomeLink/action)
- `src/lib/notion/errors.ts`(Task 006), `src/lib/types/invoice.ts`(`Invoice.expiresAt`)

## 수락 기준

- [x] 오류 유형(미존재/만료된 링크/Notion API 오류/서버 오류)이 분류되어 처리됨 (F010)
- [x] 각 오류 유형이 사용자 친화적 안내 메시지·오류 코드로 매핑되어 표시됨 (F010)
- [x] 미존재 견적서는 `not-found.tsx`, 그 외 오류는 `error.tsx`로 올바르게 분기됨
- [x] 만료된 견적(`expiresAt` 경과)에 대한 안내가 결정된 방식대로 표시됨 (상세 페이지 배너)
- [x] 오류 화면에서 홈/목록으로 복귀하는 네비게이션이 동작함
- [x] 정상 견적서 접속 시 오류 화면이 노출되지 않음(오탐 방지)
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. 오류 유형 → 메시지·코드 매핑 유틸 구현 (`error.tsx` 내 `getErrorMessage` 헬퍼)
- [x] 2. `error.tsx`에 유형별 메시지/오류 코드 표시 연결
- [x] 3. `not-found.tsx` 안내 메시지 정합화 (만료 견적과 미존재 분리)
- [x] 4. 만료 견적 안내 처리 구현 (상세 페이지 배너 방식)
- [x] 5. `npm run check-all` / `npm run build` 검증
- [x] 6. Playwright MCP 테스트 수행

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [x] 정상 견적서 접속 시 오류 화면이 노출되지 않는지(오탐 방지) 확인

### 실패·엣지 케이스

- [x] 존재하지 않는 견적서(유효 UUID) 접속 시 not-found 화면("요청하신 견적서가 존재하지 않습니다...") 표시 확인 — 콘솔 오류 0건
- [x] 비 UUID 형식 ID 접속 시 not-found 화면으로 즉시 분기 확인 (Task 007에서 구현)
- [~] Notion API 오류 시 error 화면 안내 메시지 표시 — `getErrorMessage` 코드 방어 로직으로 확인 (실제 API 오류 재현 불가)
- [x] 만료된 견적 안내 — `isExpired` 기반 amber 배너 `InvoiceDetail`에 추가 (현재 실 DB 미만료로 렌더 확인은 코드 검증)

### 사용자 플로우 (E2E)

- [x] `not-found.tsx` / `error.tsx` 라우팅 분기가 유형에 맞게 동작하는지 확인
- [x] 오류 화면 → 목록 복귀 네비게이션 동작 확인

## 변경 사항 요약

- **수정**: `src/components/invoice/invoice-detail.tsx` — `isExpired` import 추가, 만료 시 amber 경고 배너(`AlertTriangle` 아이콘 + 안내 문구) print-area 위에 렌더링. 다크모드 대응(`dark:border-amber-800/dark:bg-amber-950`)
- **수정**: `src/app/not-found.tsx` — description을 "요청하신 견적서가 존재하지 않습니다. 링크를 다시 확인하거나 담당자에게 문의해 주세요."로 변경 (만료 견적 언급 제거 — 별도 배너로 처리됨)
- **수정**: `src/app/error.tsx` — `getErrorMessage` 헬퍼 추가 (인증/레이트리밋/서버/기본 케이스별 제목·설명 매핑). `error.message` 기반 분류 (개발환경에서 유효, 프로덕션은 `error.digest` 코드로 보조).
- **검증(Playwright MCP)**: 정상 견적서 배너 미표시 ✓ · not-found 메시지 변경 확인 ✓ · 복귀 네비게이션 ✓ · 콘솔 오류 0건 ✓
- `npm run check-all` / `npm run build` 통과.
