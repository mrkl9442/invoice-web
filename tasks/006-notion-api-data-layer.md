# Task 006: Notion API 연동 및 데이터 파싱 레이어 구축

> **Phase 3: 핵심 기능 구현**
> 관련 기능: F001(견적서 조회), F004(목록 조회)
> 선행: Task 002(도메인/Notion 타입 정의 — 완료)
> 후행 의존: Task 007(실데이터 연동), Task 010(오류 처리)의 선행 조건이며 Phase 3 최우선

## 고수준 명세

`@notionhq/client`를 도입하여 Notion API로부터 견적서 데이터를 조회하고, 원시 응답을
내부 도메인 타입(`Invoice`, `InvoiceSummary`, `InvoiceItem`)으로 파싱하는 데이터 레이어를
구축한다. 견적서(Invoices) 데이터베이스 목록 조회와 페이지 ID 기반 단일 견적서 조회를
제공하며, 품목(Items)은 `항목` relation으로 연결된 페이지를 retrieve하여 결합한다.
총액은 품목 금액 합계(부가세 미적용)로 계산하고, 공급자 정보는 환경변수(`SUPPLIER_*`)에서
주입한다. UI/페이지 교체는 Task 007에서 수행하며, 본 Task는 **순수 데이터 레이어**에 집중한다.

> **데이터 소스 기준**: Invoices DB(`견적서번호`/`발행일`/`상태`/`유효기간`/`총금액`/`클라이언트명`/`항목` relation),
> Items DB(`항목명`/`금액`/`단가`/`수량`/`Invoices` relation). 부가세 미적용.

> **사전 조건**: 사용자가 `.env.local`에 실제 `NOTION_API_KEY`, `NOTION_DATABASE_ID`,
> `SUPPLIER_*` 값을 설정하고 Notion Integration이 대상 DB에 연결되어 있어야 한다.

## 관련 파일

### 신규 생성

- `src/lib/notion/client.ts` — `@notionhq/client` `Client` 초기화(`serverEnv.NOTION_API_KEY`), `import 'server-only'` 가드
- `src/lib/notion/queries.ts` — `queryInvoiceSummaries()`(`databases.query`), `getInvoicePage(id)`(`pages.retrieve`), 품목 relation 페이지 병렬 조회
- `src/lib/notion/mapper.ts` — 원시 응답 → 도메인 타입 매퍼, `getSupplierFromEnv()`, `mapNotionStatus()`, `readAmount()`(number/formula/rollup 판별)
- `src/lib/notion/errors.ts` — 오류 분류(`InvoiceNotFoundError`, `NotionApiError`, `InvalidInvoiceDataError`) + `@notionhq/client` 오류 매핑
- `src/lib/notion/index.ts` — 공개 API 배럴(`getInvoice`, `queryInvoiceSummaries` 등)

### 수정

- `src/lib/env.ts` — 런타임에 Notion 값 누락 시 명확한 에러를 던지는 접근자(`getNotionConfig()`) 추가(스키마는 optional 유지하여 빌드 보호)
- `.env.example` — 필요 시 주석 보강 (Items DB 직접 쿼리 전략 채택 여부 확정 반영)

### 참조

- `src/lib/types/notion.ts`(`NotionInvoicePageProperties`, `NotionItemPageProperties`, `NotionAmountProperty`, `NOTION_STATUS_VALUES`, `NotionPageObject`)
- `src/lib/types/invoice.ts`(`Invoice`, `InvoiceSummary`, `InvoiceItem`, `Supplier`, `Client`, `InvoiceStatus`)
- `src/lib/mock/invoice.ts` — 매핑 결과 비교용 참조(amount=quantity×unitPrice, total=합계 정합성 기준)

## 수락 기준

- [x] `@notionhq/client` 설치 및 `Client` 초기화 모듈(`server-only`) 구성
- [x] `queryInvoiceSummaries()`가 Invoices DB 목록을 `InvoiceSummary[]`로 반환 (F004)
- [x] `getInvoice(id)`가 단일 견적서를 `Invoice`(품목 결합 포함)로 반환 (F001)
- [x] 원시 응답 → 도메인 타입 매퍼가 모든 속성을 정확히 매핑(상태 `status`, 날짜, 금액 `formula`)
- [x] 총액 = 품목 금액 합계(부가세 미적용)로 계산되고 Notion `총금액`과 정합성 검증·로깅
- [x] `금액` 누락 품목은 `수량 × 단가`로 보정
- [x] 미존재 page id·API 오류·잘못된 응답이 분류된 오류 타입으로 처리됨
- [x] `npm run check-all` / `npm run build` 통과

## 구현 단계

- [x] 1. `npm i @notionhq/client` 및 `src/lib/notion/client.ts` 초기화 모듈 작성
- [x] 2. `errors.ts` 오류 분류 + `@notionhq/client` 오류 매핑 구현
- [x] 3. `mapper.ts` 구현 (`readAmountFromFormula`/`mapNotionStatus`/`getSupplierFromEnv`/`parseNotionDate` 포함)
- [x] 4. `queries.ts` 구현 (목록 조회 + 단일 조회 + 품목 relation 병렬 결합 + data_source_id 해석)
- [x] 5. `index.ts` 배럴 및 `env.ts` `getNotionConfig()` 접근자 추가
- [x] 6. `npm run check-all` / `npm run build` 검증
- [x] 7. 실 Notion DB 검증 (디버그 라우트 + HTTP — 아래 체크리스트, 검증 후 라우트 제거)

## 테스트 체크리스트

> **검증 방식 주석**: 데이터 레이어는 UI가 없으므로 임시 디버그 라우트(`/api/debug-invoices`, JSON 반환)를 만들어 dev 서버 + HTTP(curl)로 조회·파싱·계산·오류 분기를 직접 검증했다. (당초 계획은 Playwright MCP였으나 검증 시점에 MCP 연결이 끊겨, JSON 응답을 직접 확인하는 HTTP 검증으로 대체 — 정합성 수치 확인에는 오히려 더 정확.) 검증 완료 후 디버그 라우트는 제거함.

### 정상 케이스

- [x] 유효한 페이지 ID 조회 시 도메인 타입(`Invoice`)으로 정확히 매핑되는지 확인
- [x] 품목 금액(수량×단가) 및 총액(품목 합계, 부가세 미적용) 수치 정합성 검증
- [x] 목록 조회가 전 견적서를 `InvoiceSummary[]`로 정확히 반환하는지 확인
- [x] 상태(`status`: 대기/승인/거절) → `InvoiceStatus` 매핑 정확성 확인

### 실패·엣지 케이스

- [x] 존재하지 않는 페이지 ID 조회 시 `InvoiceNotFoundError`로 처리되는지 확인
- [x] Notion API 오류(4xx/5xx)·타임아웃·잘못된 응답 형식 예외 처리 확인 (`classifyNotionError` 코드 검증)
- [x] 빈 품목 목록(총액 0) 파싱 시 오류 없이 처리되는지 확인 (`items.reduce` → 0, 코드 방어 확인)
- [x] 필수 속성(클라이언트명/상태/날짜) 누락 데이터의 방어적 파싱 확인 (코드 방어: `?? ''`/기본값/`new Date(0)` + 경고 로깅)
- [x] 수량 0/음수, 특수문자 품명 등 경계값 파싱 정합성 확인 (코드 방어: `수량 ?? 0`, title `trim()`)

### 데이터 정합성

- [x] Notion `총금액`(실제: number)과 계산 총액 일치 여부 검증·불일치 시 로깅 확인 (검증값: notionTotal=5,000,000 = 품목합계=5,000,000)

## 변경 사항 요약

- **신규**: `src/lib/notion/client.ts`(`server-only` + 지연 초기화 Proxy 싱글턴), `errors.ts`(`InvoiceNotFoundError`/`NotionApiError`/`InvalidInvoiceDataError` + `classifyNotionError`로 `APIErrorCode` 기반 분류: 404→NotFound, 401/403→인증, 429→레이트리밋, 5xx→서버, 타임아웃 등 + 타입가드), `mapper.ts`(`getSupplierFromEnv`/`mapNotionStatus`/`readAmountFromFormula`/`parseNotionDate` + Invoice/InvoiceSummary/InvoiceItem 매퍼), `queries.ts`(`queryInvoiceSummaries`/`getInvoicePage` + 커서 페이지네이션 + 품목 relation 병렬 retrieve + `data_source_id` 해석·캐시), `index.ts`(공개 배럴)
- **수정**: `src/lib/env.ts`(`getNotionConfig()` 런타임 접근자 추가 — 스키마는 빌드 보호 위해 optional 유지), `src/lib/types/notion.ts`(실제 응답 구조 반영 보정)
- **실제 Notion DB 구조 확정**(CSV 추정 → API 응답으로 검증): `상태`=**status** 타입(select 아님), `금액`=**formula**(number 결과), `총금액`=**number**(rollup/formula 아님), 날짜=ISO 8601
- **핵심 버그 발견·수정**: `@notionhq/client` **v5.22.0**에서 `databases.query()` → **`dataSources.query()`** 변경(Notion 2025-09 data source 개념). `databases.retrieve(databaseId).data_sources[0].id`로 `data_source_id`를 해석. **`client.ts`에서 `notionVersion: '2022-06-28'` 강제 시 응답에 `data_sources` 필드가 없어 조회 실패** → `notionVersion` 명시 제거(SDK 기본값 사용)로 해결.
- **검증(디버그 라우트 + HTTP)**: 목록 조회(count=1, INV-2026-001/ABC회사/총액 5,000,000/pending) ✓ · 단일 조회 품목 3건 정합성(`totalMatchesItemSum=true`, `itemAmountsMatchQtyXPrice=true`, 계산총액=Notion총액=5,000,000) ✓ · 존재하지 않는 ID → `InvoiceNotFoundError` ✓ · 엣지/오류 분기는 코드 방어 로직으로 확인.
- `npm run check-all` / `npm run build` 통과. 임시 디버그 라우트(`src/app/api/debug-invoices`)와 탐사 스크립트(`scripts/probe-ds-*.mjs`)·Playwright 산출물(`.playwright-mcp/`)은 검증 후 제거, `.gitignore`에 `.playwright-mcp/` 추가.
- **주의/후속**: ① `SUPPLIER_*`는 현재 `.env.local` placeholder(실값 교체 필요). ② 실 데이터가 1건뿐이라 다중 견적서/승인·거절 상태/빈 품목은 코드 방어 로직으로만 확인됨(Task 007 실연동 시 추가 관찰 권장). ③ 데이터 레이어 검증은 Playwright가 아닌 HTTP로 수행함(위 주석 참조).
