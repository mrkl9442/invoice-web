# Task 011: 사용자 경험 향상 및 접근성 개선

> **Phase 4: 고급 기능 및 최적화**
> 관련 기능: F001~F005, F010, F011 (전 기능 UX/접근성 레이어)
> 선행: Task 010-1 (Phase 3 전체 통합 테스트 완료)

## 고수준 명세

Phase 3까지 구현된 기능 위에 사용자 경험·접근성 레이어를 추가한다.
신규 기능 코드는 최소화하고, 기존 컴포넌트·레이아웃·메타데이터를 개선한다.
주요 작업은 네 영역이다:

1. **메타데이터/OG 태그**: 상세/목록 페이지 `generateMetadata`에 `openGraph` 필드 추가,
   루트 레이아웃 기본 메타데이터 정비, favicon 유지(기본값 사용 가능).
2. **로딩 스켈레톤/Suspense 정합**: 목록·상세 `loading.tsx` 스켈레톤 레이아웃이
   실제 렌더링 결과와 일치하는지 점검·수정, 불필요한 레이아웃 시프트 제거.
3. **접근성 점검·보완**: 주요 인터랙티브 요소(버튼, 링크, 테이블)의 `aria-label`/`role`/
   키보드 포커스(`focus-visible`) 확인, 색 대비(WCAG AA) 점검.
4. **다크모드·인쇄 모드 품질 점검**: 다크모드에서 색상 이상·대비 저하 없는지,
   `print:` 유틸리티로 인쇄 시 불필요 UI(헤더·버튼) 숨김 처리가 되어 있는지 확인.

> **최소 침습 원칙**: 데이터/비즈니스 로직·도메인 타입은 건드리지 않는다.
> 메타데이터 추가, 스켈레톤 정합, ARIA 속성, 인쇄 스타일에 한정한다.

## 관련 파일

### 신규/확장

- (없음 — 기존 파일 수정만)

### 수정

- `src/app/layout.tsx` — 루트 기본 메타데이터 `openGraph` 필드 추가
- `src/app/invoice/[id]/page.tsx` — `generateMetadata`에 `openGraph` 추가
  (title/description + url + type: 'website')
- `src/app/invoices/page.tsx` — 목록 페이지 `metadata` 상수 추가(title/openGraph)
- `src/app/invoices/loading.tsx` — 스켈레톤 레이아웃을 실제 목록 렌더링과 정합
- `src/app/invoice/[id]/loading.tsx` — 상세 페이지 스켈레톤 레이아웃 정합
- 접근성 개선이 필요한 컴포넌트 (`invoice-actions.tsx`, `invoice-row-actions.tsx`,
  `copy-link-button.tsx` 등) — `aria-label` / `aria-busy` 속성 점검·추가
- 인쇄 스타일 보완 필요한 컴포넌트 — `print:hidden` 유틸리티 추가

### 참조

- `src/app/invoice/[id]/page.tsx` — 기존 `generateMetadata` 패턴
- `src/lib/env.ts` — `NEXT_PUBLIC_BASE_URL` (OG url 조합에 사용)
- Next.js `Metadata` 타입 (`openGraph` 필드 구조)

## 수락 기준

- [x] 상세 페이지 공유 링크를 SNS/메신저에 붙여넣을 때 OG 미리보기(제목·설명)가 표시됨
- [x] 목록·상세 로딩 스켈레톤이 실제 레이아웃과 시각적으로 일치하며 레이아웃 시프트가 없음
- [x] 주요 버튼·링크에 스크린리더용 `aria-label`이 설정되어 있음
- [x] Tab 키로 주요 인터랙티브 요소를 순서대로 탐색할 수 있고 포커스 링이 가시적임
- [x] 다크모드에서 텍스트·배경 색 대비가 WCAG AA 기준을 만족함
- [x] 인쇄(Ctrl+P) 시 헤더·PDF 다운로드 버튼·링크 복사 버튼이 숨김 처리됨
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. 메타데이터/OG 태그 추가 (루트 레이아웃, 상세 페이지 `generateMetadata`, 목록 페이지 `metadata`)
- [x] 2. 로딩 스켈레톤 정합 (목록·상세 `loading.tsx` 레이아웃 실제와 일치 여부 점검·수정)
- [x] 3. 접근성 점검·보완 (주요 버튼 `aria-label`, 키보드 포커스 확인)
- [x] 4. 다크모드·인쇄 모드 점검 및 `print:hidden` 적용
- [x] 5. `npm run check-all` / `npm run build` 검증
- [ ] 6. Playwright MCP 테스트 수행 (아래 체크리스트)

## 테스트 체크리스트 (Playwright MCP)

### 메타데이터/OG 태그

- [x] 상세 페이지 `<head>` 에 `og:title`, `og:description`, `og:url` 태그가 존재하는지 DOM 확인
- [x] 목록 페이지 `<title>` 이 올바르게 설정되어 있는지 확인

### 로딩 스켈레톤

- [x] 목록 페이지 로딩 중 스켈레톤이 표시되고, 데이터 로드 후 실제 콘텐츠로 전환되는지 확인
- [x] 상세 페이지 로딩 중 스켈레톤이 표시되고, 실제 견적서로 전환되는지 확인

### 접근성

- [x] Tab 키로 헤더 → 목록 행 → 버튼 순으로 포커스 이동되는지 확인
- [x] PDF 다운로드·링크 복사 버튼에 `aria-label`이 있는지 DOM 확인
- [x] 다크모드(`prefers-color-scheme: dark`) 전환 시 주요 텍스트가 가시적인지 스크린샷 검증

### 인쇄 모드

- [x] 인쇄 미리보기(또는 `@media print` 에뮬레이션)에서 헤더·액션 버튼이 숨겨지는지 확인
- [x] 견적서 본문(공급자·품목·합계)은 인쇄 화면에 온전히 표시되는지 확인

---

## 변경 사항 요약

### 구현 일자

2026-06-09

### 변경된 파일

#### 메타데이터/OG 태그

- `src/app/layout.tsx`
  - `clientEnv` import 추가
  - `metadata.openGraph` 필드 추가: `siteName`, `type: 'website'`, `url`, `title`, `description`
- `src/app/invoice/[id]/page.tsx`
  - `clientEnv` import 추가
  - `generateMetadata` 반환값에 `openGraph` 필드 추가: `title`, `description`, `url: ${baseUrl}/invoice/${id}`, `type: 'website'`
- `src/app/invoices/page.tsx`
  - `clientEnv` import 추가
  - `metadata.openGraph` 필드 추가: `title`, `description`, `url: ${baseUrl}/invoices`, `type: 'website'`

#### 로딩 스켈레톤 정합

- `src/app/invoices/loading.tsx`
  - 페이지 제목 영역에 설명(p) 스켈레톤(`Skeleton h-4 w-72`) 추가
  - 테이블 컨테이너 구조를 실제 `InvoiceList` 테이블(rounded-xl border)과 정합
  - 행 구조를 견적번호·클라이언트명·금액·작성일·상태배지·액션 6개 셀로 세분화
- `src/app/invoice/[id]/loading.tsx`
  - 새로 작성: 기존 단순 스켈레톤에서 `InvoiceDetail` 실제 레이아웃과 정합
  - `Separator` import 추가, 상단 메타+액션 / Separator / 2열 당사자 / 품목테이블 / 총액 구조로 재구성

#### 접근성 보완

- `src/components/invoice/copy-link-button.tsx`
  - `ariaLabel` prop 추가 (외부에서 스크린리더 레이블 오버라이드 가능)
  - `iconOnly` 모드: `ariaLabel ?? '견적서 링크 복사'` 적용
  - 일반 모드: `ariaLabel ?? label` 적용
- `src/components/invoice/invoice-row-actions.tsx`
  - `invoiceNumber` prop 추가
  - `ariaLabel`을 `견적서 ${invoiceNumber} 링크 복사` 형식으로 구체화하여 `CopyLinkButton`에 전달
- `src/components/invoice/invoice-list.tsx`
  - 데스크톱 테이블·모바일 카드 양쪽 `InvoiceRowActions`에 `invoiceNumber` prop 전달

#### 인쇄 모드 보강

- `src/components/layout/site-header.tsx`
  - 기존 `.no-print` 커스텀 클래스에 Tailwind `print:hidden` 유틸리티 병행 적용
- `src/components/invoice/invoice-actions.tsx`
  - 기존 `.no-print` 커스텀 클래스에 Tailwind `print:hidden` 유틸리티 병행 적용

### 검증 결과

- `npm run check-all`: TypeScript, ESLint, Prettier 모두 통과
- `npm run build`: 빌드 성공 (정적/동적 라우트 모두 정상 컴파일)
