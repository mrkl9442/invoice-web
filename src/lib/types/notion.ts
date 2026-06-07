/**
 * Notion API 원시 응답 타입 정의
 *
 * @notionhq/client 패키지 없이 직접 정의한 Notion API 응답 구조 타입입니다.
 * Task 006(Notion API 연동)에서 @notionhq/client 설치 후 이 타입들을 패키지 타입과 연결합니다.
 *
 * 실제 Notion 데이터베이스 구조(CSV 확인 기준):
 * - Invoices DB: 견적서번호(title), 발행일(date), 상태(select), 유효기간(date),
 *   총금액(rollup 추정), 클라이언트명(rich_text), 항목(relation → Items DB)
 * - Items DB: 항목명(title), 금액(formula 추정), 단가(number), 수량(number),
 *   Invoices(relation → Invoices DB)
 *
 * 참조: https://developers.notion.com/reference/page-object
 */

// ─────────────────────────────────────────────
// Notion 공통 타입
// ─────────────────────────────────────────────

/**
 * Notion rich_text 항목 (텍스트 콘텐츠의 기본 단위)
 */
export interface NotionRichTextItem {
  plain_text: string
  href: string | null
  annotations: {
    bold: boolean
    italic: boolean
    strikethrough: boolean
    underline: boolean
    code: boolean
    color: string
  }
}

/**
 * Notion 날짜 속성 값
 */
export interface NotionDateValue {
  start: string
  end: string | null
  time_zone: string | null
}

/**
 * Notion select 옵션 항목
 */
export interface NotionSelectOption {
  id: string
  name: string
  color: string
}

/**
 * Notion relation 참조 항목 (연결된 페이지 ID)
 */
export interface NotionRelationItem {
  id: string
}

// ─────────────────────────────────────────────
// Notion 속성 타입 (Property Value Types)
// ─────────────────────────────────────────────

/**
 * Notion title 속성
 */
export interface NotionTitleProperty {
  type: 'title'
  title: NotionRichTextItem[]
}

/**
 * Notion rich_text 속성
 */
export interface NotionRichTextProperty {
  type: 'rich_text'
  rich_text: NotionRichTextItem[]
}

/**
 * Notion number 속성
 */
export interface NotionNumberProperty {
  type: 'number'
  number: number | null
}

/**
 * Notion date 속성
 */
export interface NotionDateProperty {
  type: 'date'
  date: NotionDateValue | null
}

/**
 * Notion select 속성
 */
export interface NotionSelectProperty {
  type: 'select'
  select: NotionSelectOption | null
}

/**
 * Notion checkbox 속성
 */
export interface NotionCheckboxProperty {
  type: 'checkbox'
  checkbox: boolean
}

/**
 * Notion 이메일 속성
 */
export interface NotionEmailProperty {
  type: 'email'
  email: string | null
}

/**
 * Notion 전화번호 속성
 */
export interface NotionPhoneNumberProperty {
  type: 'phone_number'
  phone_number: string | null
}

/**
 * Notion URL 속성
 */
export interface NotionUrlProperty {
  type: 'url'
  url: string | null
}

/**
 * Notion relation 속성 (다른 데이터베이스 페이지와의 연결)
 * Invoices DB의 `항목`, Items DB의 `Invoices`에 사용됩니다.
 */
export interface NotionRelationProperty {
  type: 'relation'
  relation: NotionRelationItem[]
  has_more?: boolean
}

/**
 * Notion formula 속성 (수식 결과)
 * Items DB의 `금액`(= 단가 × 수량)이 formula로 구성된 경우 사용됩니다.
 *
 * TODO(Task 006): 실제 API 응답에서 `금액`이 number/formula 중 무엇인지 확인 후 확정.
 */
export interface NotionFormulaProperty {
  type: 'formula'
  formula: {
    type: 'number' | 'string' | 'boolean' | 'date'
    number?: number | null
    string?: string | null
    boolean?: boolean | null
    date?: NotionDateValue | null
  }
}

/**
 * Notion rollup 속성 (연결된 페이지 값의 집계)
 * Invoices DB의 `총금액`(= 항목 금액 합계)이 rollup으로 구성된 경우 사용됩니다.
 *
 * TODO(Task 006): 실제 API 응답에서 `총금액`이 number/formula/rollup 중 무엇인지 확인 후 확정.
 */
export interface NotionRollupProperty {
  type: 'rollup'
  rollup: {
    type: 'number' | 'array' | 'date'
    number?: number | null
    function: string
  }
}

/**
 * Notion 속성 값 유니온 타입 (견적서/품목에 사용되는 타입들)
 */
export type NotionPropertyValue =
  | NotionTitleProperty
  | NotionRichTextProperty
  | NotionNumberProperty
  | NotionDateProperty
  | NotionSelectProperty
  | NotionCheckboxProperty
  | NotionEmailProperty
  | NotionPhoneNumberProperty
  | NotionUrlProperty
  | NotionRelationProperty
  | NotionFormulaProperty
  | NotionRollupProperty

/**
 * 금액 계열 속성의 가능한 형태
 * `총금액`/`금액`이 number/formula/rollup 중 무엇으로 설정되었는지 확정 전까지 유연하게 대응합니다.
 */
export type NotionAmountProperty =
  | NotionNumberProperty
  | NotionFormulaProperty
  | NotionRollupProperty

// ─────────────────────────────────────────────
// Notion 견적서(Invoices) 데이터베이스 속성 타입
// ─────────────────────────────────────────────

/**
 * Notion 견적서 페이지의 properties 타입 (Invoices DB)
 *
 * 실제 Invoices 데이터베이스 컬럼과 1:1로 대응합니다.
 */
export interface NotionInvoicePageProperties {
  /** 견적 번호 (Notion title 속성) */
  견적서번호: NotionTitleProperty
  /** 발행일 */
  발행일: NotionDateProperty
  /** 견적 상태 (대기 | 승인 | 거절) */
  상태: NotionSelectProperty
  /** 견적 유효기간 */
  유효기간: NotionDateProperty
  /** 총금액 (품목 금액 합계, 부가세 미적용) */
  총금액: NotionAmountProperty
  /** 클라이언트 회사명 */
  클라이언트명: NotionRichTextProperty
  /** 품목 relation (→ Items DB) */
  항목: NotionRelationProperty
}

// ─────────────────────────────────────────────
// Notion 품목(Items) 데이터베이스 속성 타입
// ─────────────────────────────────────────────

/**
 * Notion 품목 페이지의 properties 타입 (Items DB)
 *
 * 실제 Items 데이터베이스 컬럼과 1:1로 대응합니다.
 */
export interface NotionItemPageProperties {
  /** 품명 (Notion title 속성) */
  항목명: NotionTitleProperty
  /** 금액 (= 단가 × 수량) */
  금액: NotionAmountProperty
  /** 단가 */
  단가: NotionNumberProperty
  /** 수량 */
  수량: NotionNumberProperty
  /** 소속 견적서 relation (→ Invoices DB) */
  Invoices: NotionRelationProperty
}

// ─────────────────────────────────────────────
// Notion 페이지 응답 타입
// ─────────────────────────────────────────────

/**
 * Notion 페이지 응답 타입
 * Notion API의 /pages/{page_id} 엔드포인트 응답 구조입니다.
 * 제네릭 P로 Invoice/Item 등 페이지 속성 타입을 지정합니다.
 */
export interface NotionPageObject<P = NotionInvoicePageProperties> {
  object: 'page'
  id: string
  created_time: string
  last_edited_time: string
  archived: boolean
  properties: P
  url: string
}

/**
 * Notion 데이터베이스 쿼리 응답 타입
 * Notion API의 /databases/{database_id}/query 엔드포인트 응답 구조입니다.
 */
export interface NotionDatabaseQueryResponse<P = NotionInvoicePageProperties> {
  object: 'list'
  results: NotionPageObject<P>[]
  next_cursor: string | null
  has_more: boolean
}

// ─────────────────────────────────────────────
// Notion select 상태값 → InvoiceStatus 매핑용 상수
// ─────────────────────────────────────────────

/**
 * Notion 데이터베이스 상태 select 옵션 이름 상수
 * Notion DB의 select 옵션 name 값과 일치해야 합니다.
 *
 * TODO(Task 006): 실제 Notion select 옵션(승인/거절)이 CSV로 확인되지 않았으므로
 * 실제 응답으로 옵션명을 최종 검증.
 */
export const NOTION_STATUS_VALUES = {
  PENDING: '대기',
  APPROVED: '승인',
  REJECTED: '거절',
} as const

export type NotionStatusValue =
  (typeof NOTION_STATUS_VALUES)[keyof typeof NOTION_STATUS_VALUES]
