# invoice-web 개발 지침 (AI Agent 전용)

본 문서는 **Coding Agent AI 전용 운영 규칙**이다. 일반 개발 지식·튜토리얼·기능 설명을 포함하지 않는다. 본 프로젝트에서만 통하는 규칙과 제약, 의사결정 기준만 기술한다.

## 프로젝트 개요

- **목적**: Notion에 입력한 견적서를 클라이언트가 고유 링크(`/invoice/[id]`)로 웹에서 확인하고 PDF로 다운로드하는 견적서 웹뷰어
- **데이터 소스**: Notion API **단일 소스**. 별도 DB·ORM 도입 **금지**
- **상세 명세 출처**: 기능 ID(F001~F011)·데이터 모델·페이지 명세는 `docs/PRD.md`가 단일 기준. 작업 순서·범위는 `docs/ROADMAP.md`가 단일 기준

## 기술 스택 제약

- **반드시** Next.js 15.5.3 App Router + Turbopack 사용. Pages Router 도입 **금지**
- **반드시** React 19.1.0 + TypeScript 5. `any` 타입 **금지**, Notion 응답은 명시적 타입으로 파싱
- **반드시** TailwindCSS v4 사용. `tailwind.config.js` 생성 **금지** (v4는 설정 파일 없는 엔진, 스타일 토큰은 `src/app/globals.css`에서 관리)
- **반드시** shadcn/ui **new-york** 스타일 사용 (`components.json` 기준). 다른 스타일로 컴포넌트 추가 **금지**
- PDF 생성은 `html2canvas` + `jsPDF` 사용 (ROADMAP Task 008 기준). 다른 PDF 라이브러리로 임의 교체 **금지**
- 패키지 매니저는 **npm** 고정. `yarn`/`pnpm` 명령 사용 **금지**

## 디렉토리 구조 규칙

```
src/
├── app/                    # App Router 라우트 전용
│   ├── invoice/[id]/       # 견적서 상세 (공개 접근)
│   ├── invoices/           # 견적서 목록 (작성자 전용)
│   ├── error.tsx           # 전역 오류 (F010)
│   ├── not-found.tsx       # 404 (F010)
│   └── layout.tsx          # 루트 레이아웃
├── components/
│   ├── ui/                 # shadcn/ui 컴포넌트 전용 — 수동 생성 금지
│   ├── layout/             # 레이아웃 컴포넌트 (container 등)
│   └── providers/          # Context Provider
└── lib/
    ├── env.ts              # 환경변수 스키마 (Zod)
    └── utils.ts            # cn() 등 공통 유틸
```

- 견적서 도메인 컴포넌트는 `src/components/invoice/`에 신규 생성 (현재 미존재, ROADMAP Task 001 기준). 임의로 `src/features/` 등 다른 경로 사용 시 ROADMAP과 충돌
- **`src/components/ui/` 하위 파일을 수동으로 생성·작성 금지**. 반드시 `npx shadcn@latest add <name>`으로만 추가
- 도메인 타입은 `src/lib/types/` 또는 `src/types/`에 정의 (ROADMAP Task 002). Notion 원시 응답 타입과 내부 도메인 타입(`Invoice`, `Supplier`, `Client`, `InvoiceItem`)을 **반드시 분리**
- Notion 연동 코드는 `src/lib/notion/`, 더미 데이터는 `src/lib/mock/`, PDF 유틸은 `src/lib/pdf/`에 배치 (ROADMAP 명시 경로 준수)

## 코드 작성 규칙

- 들여쓰기 **2칸 고정**
- **모든 주석·문서·커밋 메시지는 한국어**로 작성 (CLAUDE.md 전역 규칙). 변수명·함수명은 영어
- 컴포넌트는 기본 **Server Component**. 클라이언트 상호작용(PDF 버튼, 클립보드 복사)이 필요한 컴포넌트에만 `'use client'` 선언
- 경로 별칭 **반드시** 사용: `@/components`, `@/lib`, `@/components/ui`, `@/lib/utils`, `@/hooks`. 상대경로 `../../` 남용 금지
- 클래스 병합은 **반드시** `cn()` (`@/lib/utils`) 사용. 문자열 직접 결합 금지
- 동적 라우트 `params`는 **Promise 타입**으로 받고 `await`로 해제 (Next.js 15 규칙, `src/app/invoice/[id]/page.tsx` 패턴 준수)
  - 올바른 예: `params: Promise<{ id: string }>` → `const { id } = await params`
  - 잘못된 예: `params: { id: string }` (동기 접근, Next.js 15에서 오류)

## 환경변수 규칙

- 환경변수는 **반드시** `src/lib/env.ts`의 Zod 스키마를 통해 접근. 컴포넌트에서 `process.env` 직접 참조 **금지**
- 서버 전용 변수(`NOTION_API_KEY`, `NOTION_DATABASE_ID`)는 `serverEnv`에서만 사용. 클라이언트 컴포넌트에서 참조 **금지**
- 브라우저 노출 변수는 **반드시** `NEXT_PUBLIC_` 접두사 + `clientEnv` 경유 (공유 링크용 `NEXT_PUBLIC_BASE_URL`)
- 새 환경변수 추가 시 `src/lib/env.ts`의 해당 스키마에 **반드시 동시 추가**

## 다중 파일 동시 수정 규칙

- **새 기능(F00x) 구현/완료 시**: 해당 코드 + `docs/ROADMAP.md`의 Task 상태(✅)를 **동시 업데이트**
- **새 환경변수 도입 시**: `src/lib/env.ts` 스키마 + `.env.example`(존재 시) + 사용처를 **동시 수정**
- **PRD 데이터 모델 변경 시**: `docs/PRD.md` + 도메인 타입 정의 파일을 **동시 수정**
- **새 작업 시작 시**: `/tasks/XXX-description.md` 작업 파일 생성 (명명 형식 `XXX-description.md`, 예: `001-setup.md`). API/비즈니스 로직 작업은 `## 테스트 체크리스트` 섹션 **필수 포함**
- **README 또는 CLAUDE.md의 기술 스택/명령어 변경 시**: 양쪽 문서 정합성 확인

## 작업 워크플로우 규칙 (ROADMAP 기준)

- 작업은 ROADMAP의 **Phase 1 → 2 → 3 → 4 순서**로 진행. "우선순위" 표기 Task를 먼저 착수
- 의존성 준수: 타입(Task 002)은 UI(003~005)의 선행, Notion 연동(Task 006)은 실데이터 연동(007, 010)의 선행
- **각 Task 단계 완료 후 중단하고 추가 지시를 대기** (ROADMAP 워크플로우 명시)

## 테스트 규칙 (절대 준수)

- **모든 기능 검증·E2E 테스트는 Playwright MCP 단일 도구로 수행**. 다른 E2E 프레임워크(Cypress 등) 도입 금지
- **구현 완료 직후 반드시 테스트 수행**. 테스트 없이 Task를 완료(✅) 처리 **절대 금지**
- **Playwright MCP 테스트 통과를 확인해야만** ROADMAP에서 ✅로 표시 가능
- API 연동·비즈니스 로직(데이터 파싱/변환, 소계·부가세(10%)·총액 계산, 상태 처리)은 **정상 + 실패 + 엣지/경계값**을 모두 검증
  - 정상: 유효 ID 조회 시 렌더링·수치 정합성
  - 실패: 존재하지 않는 페이지 ID, Notion API 4xx/5xx·타임아웃, 잘못된 응답 형식
  - 엣지: 빈 품목 목록, 공급자/클라이언트 속성 누락, 수량 0/음수, 특수문자, 만료 견적

## AI 의사결정 기준

- **기능 범위 판단**: PRD "MVP 이후 기능 (제외)" 목록(승인/거절 버튼, 이메일 발송, 자동 만료, 다국어, 템플릿 선택, 알림)은 요청이 명시되지 않는 한 **구현 금지**
- **데이터 조회 위치 판단**: 견적서 데이터 조회는 **서버 컴포넌트에서 SSR**로 수행 (PRD 기술 스택 명시). 클라이언트에서 Notion API 직접 호출 금지 (토큰 노출 위험)
- **오류 처리 분기 판단**: 데이터 없음/유효하지 않은 ID → `notFound()` 호출. Notion API 오류·서버 오류 → `error.tsx`. 두 경로를 혼동하지 말 것
- **공급자 정보 출처 모호 시**: PRD상 "환경변수 또는 Notion 속성" 중 ROADMAP Task 006의 "공급자 정보(환경변수/Notion 속성) 결합 로직" 기준을 따름
- **모호한 요청 수신 시**: 사용자에게 즉시 질문하기 전, 먼저 `docs/PRD.md`·`docs/ROADMAP.md`·현재 코드베이스를 분석해 추론 가능한 범위를 도출하고 구체안을 제시

## 금지 사항 (절대)

- ❌ Notion 외 별도 데이터베이스/ORM 도입
- ❌ `src/components/ui/` 하위 파일 수동 작성 (반드시 shadcn CLI 사용)
- ❌ `process.env` 직접 참조 (반드시 `src/lib/env.ts` 경유)
- ❌ 클라이언트 컴포넌트에서 `NOTION_API_KEY`/`NOTION_DATABASE_ID` 사용
- ❌ Next.js 15 동적 `params`/`searchParams`를 동기 접근 (Promise + await 필수)
- ❌ `tailwind.config.js` 생성 (v4는 설정 파일 미사용)
- ❌ 테스트(Playwright MCP) 통과 없이 Task ✅ 처리
- ❌ PRD "MVP 이후 제외 기능" 임의 구현
- ❌ 주석·커밋 메시지·문서를 영어로 작성 (한국어 필수)
- ❌ `yarn`/`pnpm` 사용 (npm 고정)

## 작업 완료 검증 명령어

```bash
npm run check-all   # typecheck + lint + format:check 통합 (완료 전 필수 통과)
npm run build       # 프로덕션 빌드 성공 확인
```

- 위 두 명령이 모두 통과하지 않으면 작업을 완료로 간주 **금지**
