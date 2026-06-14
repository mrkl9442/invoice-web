# Task 013: 관리자 레이아웃 적용 및 목록 화면 통합

## 목표

`/invoices` 경로에 관리자 전용 레이아웃을 적용하고, 공개 견적서 상세 페이지(`/invoice/[id]`)와 레이아웃 경계를 분리합니다.

## 관련 파일

### 신규 생성

- `src/app/(admin)/layout.tsx` — 관리자 레이아웃 (사이드바 + 모바일 헤더)
- `src/app/(admin)/invoices/page.tsx` — 기존 invoices 페이지 이전
- `src/app/(admin)/invoices/loading.tsx` — 기존 loading 이전
- `src/app/(public)/layout.tsx` — 퍼블릭 레이아웃 (SiteHeader)
- `src/app/(public)/invoice/[id]/page.tsx` — 기존 invoice detail 이전
- `src/app/(public)/invoice/[id]/loading.tsx` — 기존 loading 이전
- `src/components/layout/admin-sidebar.tsx` — 데스크톱 사이드바
- `src/components/layout/admin-mobile-header.tsx` — 모바일 헤더 + Sheet 드로어

### 수정

- `src/app/layout.tsx` — SiteHeader 제거 (전역 ThemeProvider + Toaster만 유지)

### 삭제

- `src/app/invoices/` (이전 완료)
- `src/app/invoice/` (이전 완료)

## 수락 기준

- [x] `/invoices` 접속 시 관리자 사이드바/헤더와 목록이 함께 렌더링
- [x] 데스크톱(lg 이상): 좌측 사이드바 (w-60) + 우측 콘텐츠 레이아웃
- [x] 모바일(lg 미만): 상단 헤더 + 햄버거 클릭 시 Sheet 드로어
- [x] "관리자" 배지로 시각적 구분
- [x] `aria-current="page"` 활성 내비게이션 표시
- [x] `/invoice/[id]`에는 관리자 레이아웃 미적용 (SiteHeader만 노출)
- [x] 관리자 영역 noindex 메타 처리 (`robots: { index: false }`)
- [x] `npm run build` 통과

## 구현 완료

### 라우트 그룹 구조

```
src/app/
├── layout.tsx          # ThemeProvider + Toaster
├── page.tsx            # redirect → /invoices
├── (admin)/
│   ├── layout.tsx      # 관리자 레이아웃
│   └── invoices/       # /invoices URL
├── (public)/
│   ├── layout.tsx      # SiteHeader
│   └── invoice/[id]/   # /invoice/[id] URL
├── not-found.tsx
└── error.tsx
```

### 관리자 사이드바 (`AdminSidebar`)

- `usePathname()`으로 활성 링크 표시 (Client Component)
- 상단: 로고 + "관리자" Badge
- 중단: 견적서 목록 내비게이션 (Receipt 아이콘)
- 하단: ThemeToggle

### 모바일 헤더 (`AdminMobileHeader`)

- lg 미만에서만 표시 (`lg:hidden`)
- Sheet로 사이드바 콘텐츠 재사용 (`AdminSidebar` 컴포넌트)
- `aria-expanded`, `aria-controls` 접근성 속성

## 테스트 체크리스트 (Playwright MCP)

### 정상 케이스

- [ ] `/invoices` 접속 시 관리자 레이아웃(사이드바/헤더·관리자 라벨)과 목록이 함께 렌더링
- [ ] 데스크톱/모바일 뷰포트 스크린샷 검증

### 실패·엣지 케이스

- [ ] 빈 목록/로딩 스켈레톤이 관리자 레이아웃 내에서 정상 표시
- [ ] `/invoice/[id]`에는 관리자 레이아웃 미노출 (SiteHeader만)

### 사용자 플로우 (E2E)

- [ ] 관리자 사이드바 내비게이션 → 목록 → 상세 페이지 이동
