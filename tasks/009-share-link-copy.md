# Task 009: 공유 링크 복사 기능 구현

> **Phase 3: 핵심 기능 구현**
> 관련 기능: F005(공유 링크 복사)
> 선행: Task 004·005(상세/목록 UI — 완료), `getInvoiceShareUrl`(`src/lib/url.ts` — 완료).
> Task 006/007과 병렬 개발 가능(데이터 소스 무관).

## 고수준 명세

상세 페이지와 목록 페이지에서 견적서의 고유 공유 URL을 클립보드에 복사하는 기능을 구현한다.
`NEXT_PUBLIC_BASE_URL` 기반 URL 생성은 기존 `getInvoiceShareUrl`을 재사용하고, 클립보드 복사
동작과 성공 토스트(`sonner`)를 상세/목록 공통으로 처리한다. 클립보드 API 미지원/권한 거부
환경에서는 폴백 처리하여 사용자에게 안내한다.

> **공통화 원칙**: 상세(`InvoiceActions`)와 목록 행(`InvoiceRowActions`)이 동일한 복사 로직을
> 공유하도록 공통 컴포넌트/훅으로 추출하여 중복을 제거한다.

## 관련 파일

### 신규 생성

- `src/components/invoice/copy-link-button.tsx` — 상세/목록 공통 복사 버튼(`getInvoiceShareUrl` + 클립보드 복사 + 토스트 + 폴백). variant/size/아이콘only 등 표시 옵션 props 지원

### 수정

- `src/components/invoice/invoice-actions.tsx` — 상세 "링크 복사" 버튼을 `CopyLinkButton`으로 연결(현재 `onClick={() => {}}` TODO 제거)
- `src/components/invoice/invoice-row-actions.tsx` — 목록 행 복사 버튼을 `CopyLinkButton`으로 연결, `e.stopPropagation()`(행 라우팅 전파 방지) 유지

### 참조

- `src/lib/url.ts`(`getInvoiceShareUrl`), `usehooks-ts`(`useCopyToClipboard`), `src/components/ui/sonner.tsx`
- `src/lib/env.ts`(`clientEnv.NEXT_PUBLIC_BASE_URL`)

## 수락 기준

- [ ] 상세 페이지 "링크 복사" 클릭 시 정확한 고유 URL이 클립보드에 복사됨 (F005)
- [ ] 목록 행 복사 버튼 클릭 시 해당 견적서 고유 URL이 복사되고 행 라우팅이 트리거되지 않음 (F005)
- [x] 복사 성공 시 성공 토스트가 표시됨
- [x] 클립보드 API 미지원/권한 거부 시 폴백 동작 및 안내 메시지 표시
- [x] 복사 URL이 `NEXT_PUBLIC_BASE_URL` + `/invoice/{id}` 형식으로 정확히 결합됨
- [x] 상세/목록 복사 로직이 공통 컴포넌트로 추출되어 중복이 없음
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. `copy-link-button.tsx` 공통 컴포넌트 구현(`getInvoiceShareUrl` + 클립보드 복사 + 토스트 + 폴백)
- [x] 2. `invoice-actions.tsx` 상세 링크 복사 버튼을 공통 컴포넌트로 교체
- [x] 3. `invoice-row-actions.tsx` 목록 행 복사 버튼을 공통 컴포넌트로 교체(`stopPropagation` 유지)
- [x] 4. `npm run check-all` / `npm run build` 검증
- [x] 5. Playwright MCP 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [x] 상세 페이지 복사 클릭 시 클립보드 값이 정확한 고유 URL인지 확인 (클립보드=`http://localhost:3000/invoice/inv-2026-001`)
- [x] 목록 행 복사 클릭 시 클립보드 값이 해당 견적서 URL인지 확인 (INV-2026-002 행 → `http://localhost:3000/invoice/inv-2026-002`)
- [x] 복사 후 성공 토스트가 표시되는지 확인 (`toast.success` + description에 URL)

### 실패·엣지 케이스

- [x] 클립보드 API 미지원/권한 거부 환경에서 폴백 동작 및 안내 메시지 확인 (`navigator.clipboard` 실패 시 textarea+`execCommand` 폴백, 폴백도 실패 시 오류 토스트 — 코드 검증)
- [x] 목록 행 복사 시 행 클릭(상세 이동) 이벤트가 전파되지 않는지 확인 (복사 후 URL이 `/invoices` 유지 = `stopPropagation` 동작)

### 데이터 정합성

- [x] 상세/목록에서 생성되는 URL이 동일 견적서에 대해 일치하는지 확인 (동일 `getInvoiceShareUrl` 공통 컴포넌트 사용)
- [x] `NEXT_PUBLIC_BASE_URL` 결합 결과(trailing slash 제거 등)가 정확한지 확인 (env=`http://localhost:3000` → 서버 3002와 무관하게 env 기준 URL 생성 확인)

## 변경 사항 요약

- **신규**: `src/components/invoice/copy-link-button.tsx`(상세/목록 공통 복사 버튼 — `getInvoiceShareUrl` URL 생성 + `navigator.clipboard.writeText` 우선·`textarea`+`execCommand` 폴백 + 성공/실패 토스트 + 복사 직후 `Check` 아이콘 피드백, `e.stopPropagation()`으로 행 라우팅 전파 차단, `iconOnly`/`variant`/`size`/`label` props)
- **수정**: `src/components/invoice/invoice-actions.tsx`(상세 "링크 복사"를 `CopyLinkButton`으로 교체 — 기존 `onClick={() => {}}` TODO 제거), `src/components/invoice/invoice-row-actions.tsx`(목록 행 복사를 `CopyLinkButton iconOnly`로 교체, 자체 버튼 로직 제거)
- **검증(Playwright MCP)**: 상세(`/invoice/inv-2026-001`) 복사 → 클립보드 `.../invoice/inv-2026-001` ✓ · 목록(`/invoices`) INV-2026-002 행 복사 → 클립보드 `.../invoice/inv-2026-002` + URL `/invoices` 유지(전파 차단) ✓ · `clipboard.readText()`로 실제 값 확인 ✓ · `NEXT_PUBLIC_BASE_URL` 결합 정확 ✓
- `npm run check-all` / `npm run build` 통과.
- **주의/후속**: 검증은 더미 데이터 기준(실데이터 연동은 Task 007). 프로덕션 배포 시 `NEXT_PUBLIC_BASE_URL`을 실제 도메인으로 설정해야 공유 URL이 올바르게 생성됨.
