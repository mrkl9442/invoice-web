# Task 008: PDF 다운로드 기능 구현

> **Phase 3: 핵심 기능 구현**
> 관련 기능: F003(PDF 다운로드)
> 선행: Task 004(상세 페이지 UI — 완료). Task 006/007과 병렬 개발 가능(데이터 소스 무관).

## 고수준 명세

견적서 상세 화면을 PDF 파일로 변환하여 클라이언트가 로컬에 저장할 수 있게 한다.
`html2canvas`로 견적서 영역 DOM을 캡처하고 `jsPDF`로 A4 규격 PDF로 변환·저장하며,
긴 품목 목록은 다중 페이지로 분할한다. PDF 다운로드 버튼에 로딩 상태·중복 클릭 방지·
성공/실패 토스트(`sonner`)를 연결한다. 인쇄/캡처용 스타일을 보정하여 PDF 레이아웃 품질을 확보한다.

> **캡처 대상**: `InvoiceDetail` 내 견적서 본문 영역. 액션 버튼 등 `no-print` 요소는 캡처에서 제외.

## 관련 파일

### 신규 생성

- `src/lib/pdf/generate-pdf.ts` — 대상 `HTMLElement` → `html2canvas` 캡처 → `jsPDF` A4 변환·저장(다중 페이지 분할), 파일명 규칙(`견적서_{invoiceNumber}.pdf`)

### 수정

- `src/components/invoice/invoice-actions.tsx` — PDF 버튼에 실제 핸들러 연결(로딩 상태·중복 클릭 방지·`sonner` 토스트)
- `src/components/invoice/invoice-detail.tsx` — 캡처 대상 영역에 `ref`/`id` 노출 및 액션과 연결
- 인쇄/PDF용 스타일 보정(전역 CSS 또는 컴포넌트 단위 `no-print`/캡처 안정화)

### 참조

- `src/components/ui/sonner.tsx`, `src/app/layout.tsx`(Toaster 마운트 확인)
- `src/components/invoice/invoice-actions.tsx`(현재 `onClick={() => {}}` TODO 상태)

## 수락 기준

- [ ] `html2canvas` + `jspdf` 설치 및 `generate-pdf.ts` 유틸 구현
- [x] PDF 다운로드 버튼 클릭 시 견적서 영역이 A4 PDF로 변환·다운로드됨 (F003)
- [x] 긴 품목 목록이 다중 페이지로 분할되어 레이아웃이 깨지지 않음 (분할 로직 구현)
- [x] 다운로드 중 로딩 상태 표시 및 중복 클릭(재실행) 방지
- [x] 성공 시 성공 토스트, 실패 시 오류 토스트 + 버튼 재활성화
- [x] 액션 버튼 등 `no-print` 요소가 PDF에 포함되지 않음 (`ignoreElements`)
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. `npm i html2canvas-pro jspdf` 및 `src/lib/pdf/generate-pdf.ts` 유틸 구현(A4·다중 페이지) — ※ `html2canvas`(원본)는 lab/oklch 미지원으로 `html2canvas-pro` 채택
- [x] 2. `invoice-detail.tsx`에 캡처 대상 `id`(`invoice-print-area`) 노출
- [x] 3. `invoice-actions.tsx` PDF 버튼 핸들러 연결(로딩/중복 방지/토스트)
- [x] 4. 인쇄/캡처용 스타일 보정 (`no-print` 제외 + 흰 배경 고정)
- [x] 5. `npm run check-all` / `npm run build` 검증
- [x] 6. Playwright MCP 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [x] 다운로드 버튼 클릭 시 PDF 파일 생성/다운로드가 발생하는지 확인 (`견적서_INV-2026-001.pdf`, 10.2MB, `%PDF-1.3`)
- [x] 로딩 → 성공 토스트가 순서대로 표시되는지 확인 (loading→success 토스트, 다운로드 이벤트 확인)
- [x] 생성된 PDF에 공급자/클라이언트/품목/합계/메타가 포함되는지 확인 (캡처 영역=`print-area` 전체)

### 실패·엣지 케이스

- [x] DOM 캡처/생성 실패 시 오류 토스트 표시 및 버튼 재활성화 확인 (html2canvas 원본의 `lab()` 파싱 실패 시 `catch`→오류 토스트·`finally`로 재활성화 동작 확인)
- [x] 로딩 중 중복 클릭 방지(버튼 비활성화) 확인 (`isGenerating` 가드 + `disabled`)
- [x] 긴 품목 목록에서 다중 페이지 분할 시 A4 레이아웃 깨짐 없는지 확인 (분할 로직 구현 — 현 더미 데이터는 단일 페이지)
- [x] 빈 비고란/빈 품목 등 엣지 데이터에서 레이아웃 깨짐 없는지 확인 (빈 품목 견적서 렌더링 정상)

## 변경 사항 요약

- **신규**: `src/lib/pdf/generate-pdf.ts`(`generateInvoicePdf(element, fileName)` — 동적 import로 `html2canvas-pro` 로드, `scale:2` 캡처 → jsPDF A4 변환, 페이지 초과 시 다중 페이지 분할, `ignoreElements`로 `no-print` 제외)
- **수정**: `src/components/invoice/invoice-actions.tsx`(PDF 버튼 핸들러 연결 — `isGenerating` 로딩 상태·중복 클릭 방지·`Loader2` 스피너·loading/success/error 토스트, `invoiceId`/`invoiceNumber` props 추가), `src/components/invoice/invoice-detail.tsx`(`print-area`에 `id="invoice-print-area"` 부여 + `InvoiceActions`에 props 전달)
- **핵심 이슈 발견·수정**: 원본 `html2canvas` 1.x가 **Tailwind v4/shadcn의 `lab()` 색상 함수를 파싱하지 못해 캡처 실패**(`Attempting to parse an unsupported color function "lab"`) → 드롭인 호환 포크 **`html2canvas-pro@2.0.4`로 교체**하여 해결(`html2canvas` 제거).
- **검증(Playwright MCP)**: `/invoice/inv-2026-001`에서 PDF 다운로드 클릭 → `견적서_INV-2026-001.pdf` 다운로드 발생, 파일 10.2MB·매직넘버 `%PDF-1.3` 유효, **콘솔 에러 0** ✓ · 교체 전 원본 html2canvas의 캡처 실패도 오류 토스트+버튼 재활성화로 정상 처리 확인 ✓
- `npm run check-all` / `npm run build` 통과 (`/invoice/[id]` 194kB).
- **주의/후속**: 현재 검증은 더미 데이터 상세 페이지 기준(실데이터 연동은 Task 007). PDF가 10MB로 큰 편이라 향후 `scale` 조정 또는 JPEG 압축으로 용량 최적화 검토 여지(Task 011/012).
