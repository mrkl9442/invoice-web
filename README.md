# 견적서 웹뷰어

Notion에 입력한 견적서를 클라이언트가 고유 링크로 웹에서 확인하고 PDF로 다운로드할 수 있는 서비스입니다.

## 프로젝트 개요

**목적**: Notion을 견적서 데이터 소스로 사용하여, 클라이언트에게 고유 링크를 공유하면 별도 앱 설치 없이 웹 브라우저에서 견적서를 확인하고 PDF로 저장할 수 있게 합니다.

**사용자**: 견적서를 발행하는 1인 프리랜서 또는 소규모 사업자, 그리고 견적서를 수령하는 클라이언트(고객)

**범위**: MVP - Notion API 연동, 견적서 웹 렌더링, PDF 다운로드, 공유 링크 복사

## 주요 페이지

1. **견적서 상세 페이지** (`/invoice/[id]`) - 공개 접근 가능
   - Notion API로 견적서 데이터 조회 및 렌더링
   - 공급자/클라이언트 정보, 품목 테이블, 합계 표시
   - PDF 다운로드 버튼
   - 공유 링크 복사 버튼

2. **견적서 목록 페이지** (`/invoices`) - 작성자 전용
   - Notion 데이터베이스 전체 목록 조회
   - 견적 번호, 클라이언트명, 금액, 작성일, 상태 표시
   - 각 견적서 공유 링크 복사

3. **오류 페이지** - 유효하지 않은 링크, API 오류 시 표시

## 핵심 기능

- **F001** Notion API 견적서 조회 - 페이지 ID 기반 데이터 파싱
- **F002** 견적서 웹 렌더링 - 표, 합계, 공급자/클라이언트 정보 표시
- **F003** PDF 다운로드 - 화면 렌더링 기반 PDF 변환 저장
- **F004** 견적서 목록 조회 - 데이터베이스 전체 목록 표시
- **F005** 공유 링크 복사 - 클립보드 URL 복사
- **F010** 오류 처리 - 유효하지 않은 링크, API 오류 안내
- **F011** 메타 정보 표시 - 견적 번호, 작성일, 유효기간, 상태 배지

## 기술 스택

- **Framework**: Next.js 15.5.3 (App Router + Turbopack)
- **Runtime**: React 19.1.0 + TypeScript 5
- **Styling**: TailwindCSS v4 + shadcn/ui (new-york style)
- **UI Components**: Badge, Button, Table, Card, Toast (Sonner)
- **데이터 소스**: Notion API (`@notionhq/client`)
- **PDF 생성**: html2canvas + jsPDF
- **배포**: Vercel

## 시작하기

```bash
# 의존성 설치
npm install

# 환경변수 설정
cp .env.example .env.local
# .env.local 파일에 Notion API 키 및 데이터베이스 ID 입력

# 개발 서버 실행
npm run dev
```

개발 서버가 실행되면 [http://localhost:3000](http://localhost:3000)에서 확인할 수 있습니다.
루트 경로(`/`)는 자동으로 `/invoices`로 리다이렉트됩니다.

```bash
# 프로덕션 빌드
npm run build

# 전체 검사 (타입체크 + 린트 + 포맷)
npm run check-all
```

## 환경변수

| 변수명                 | 설명                                 |
| ---------------------- | ------------------------------------ |
| `NOTION_API_KEY`       | Notion 통합 API 토큰                 |
| `NOTION_DATABASE_ID`   | 견적서 Notion 데이터베이스 ID        |
| `NEXT_PUBLIC_BASE_URL` | 서비스 베이스 URL (공유 링크 생성용) |

## 개발 상태

- 기본 프로젝트 구조 설정 완료
- 개발 중: Notion API 연동, 견적서 렌더링 구현
- 계획: PDF 다운로드, 공유 링크 복사, 오류 처리 UI

## 문서

- [PRD 문서](./docs/PRD.md) - 상세 요구사항
- [개발 로드맵](./docs/ROADMAP.md) - 개발 계획 (예정)
- [개발 가이드](./CLAUDE.md) - 개발 지침
