/**
 * Notion 원시 응답 → 도메인 타입 매퍼 (서버 전용)
 *
 * Notion API 응답 객체를 내부 도메인 타입(Invoice, InvoiceSummary, InvoiceItem)으로
 * 변환하는 순수 함수들을 제공합니다.
 *
 * [실제 API 응답 확인 결과]
 * - `총금액`: number 타입 (rollup/formula 아님)
 * - `금액`: formula 타입 (formula.type='number', formula.number=단가×수량)
 * - `상태`: status 타입 (select 아님)
 * - 날짜: ISO 8601 형식 (YYYY-MM-DD)으로 반환됨
 */

import 'server-only'
import { serverEnv } from '@/lib/env'
import {
  InvoiceStatus,
  type Invoice,
  type InvoiceSummary,
  type InvoiceItem,
  type Supplier,
} from '@/lib/types/invoice'
import { NOTION_STATUS_VALUES } from '@/lib/types/notion'
import type {
  NotionInvoicePageProperties,
  NotionItemPageProperties,
  NotionFormulaProperty,
} from '@/lib/types/notion'
import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints'

// ─────────────────────────────────────────────
// 공급자 정보 (환경변수에서 주입)
// ─────────────────────────────────────────────

/**
 * 환경변수(SUPPLIER_*)에서 공급자 정보를 읽어 Supplier 객체를 반환합니다.
 *
 * SUPPLIER_* 환경변수가 미설정된 경우 빈 문자열로 채워 빌드/런타임 오류를 방지합니다.
 * 실 서비스 전 반드시 .env.local에 SUPPLIER_* 값을 설정해야 합니다.
 */
export function getSupplierFromEnv(): Supplier {
  return {
    name: serverEnv.SUPPLIER_NAME ?? '',
    businessNumber: serverEnv.SUPPLIER_BUSINESS_NUMBER ?? '',
    address: serverEnv.SUPPLIER_ADDRESS ?? '',
    contactName: serverEnv.SUPPLIER_CONTACT_NAME ?? '',
    contactEmail: serverEnv.SUPPLIER_CONTACT_EMAIL ?? '',
  }
}

// ─────────────────────────────────────────────
// 상태 매핑
// ─────────────────────────────────────────────

/**
 * Notion status 속성의 name 값을 InvoiceStatus enum으로 변환합니다.
 *
 * 매핑표:
 * - '대기' → InvoiceStatus.PENDING
 * - '승인' → InvoiceStatus.APPROVED
 * - '거절' → InvoiceStatus.REJECTED
 * - 미매칭/null → InvoiceStatus.PENDING (방어적 기본값)
 *
 * @param statusName - Notion status 속성의 name 값 (null 가능)
 */
export function mapNotionStatus(
  statusName: string | null | undefined
): InvoiceStatus {
  if (!statusName) {
    console.warn('[mapper] 상태 값이 없어 기본값(PENDING)으로 처리합니다.')
    return InvoiceStatus.PENDING
  }

  switch (statusName) {
    case NOTION_STATUS_VALUES.PENDING:
      return InvoiceStatus.PENDING
    case NOTION_STATUS_VALUES.APPROVED:
      return InvoiceStatus.APPROVED
    case NOTION_STATUS_VALUES.REJECTED:
      return InvoiceStatus.REJECTED
    default:
      console.warn(
        `[mapper] 알 수 없는 상태 값 "${statusName}", 기본값(PENDING)으로 처리합니다.`
      )
      return InvoiceStatus.PENDING
  }
}

// ─────────────────────────────────────────────
// 금액 읽기 헬퍼
// ─────────────────────────────────────────────

/**
 * Items DB의 `금액` 속성(formula 타입)에서 숫자 값을 추출합니다.
 *
 * [실제 API 응답]
 * {
 *   type: 'formula',
 *   formula: { type: 'number', number: 3000000 }
 * }
 *
 * formula 결과가 number가 아니거나 null인 경우 null을 반환합니다.
 *
 * @param amountProp - formula 속성 객체
 * @returns 금액 숫자, 읽을 수 없으면 null
 */
export function readAmountFromFormula(
  amountProp: NotionFormulaProperty
): number | null {
  if (amountProp.type !== 'formula') return null
  if (amountProp.formula.type !== 'number') return null
  return amountProp.formula.number ?? null
}

// ─────────────────────────────────────────────
// 날짜 파싱
// ─────────────────────────────────────────────

/**
 * Notion date 속성의 start 값을 JS Date 객체로 안전하게 변환합니다.
 *
 * Notion API 응답의 날짜는 ISO 8601 형식(YYYY-MM-DD 또는 YYYY-MM-DDTHH:mm:ss.SSSZ)으로
 * 반환됩니다. 파싱 실패 시 null을 반환합니다.
 *
 * @param dateStr - ISO 날짜 문자열 또는 null/undefined
 * @returns 유효한 Date 객체 또는 null
 */
export function parseNotionDate(
  dateStr: string | null | undefined
): Date | null {
  if (!dateStr) return null

  // ISO 8601 날짜 파싱
  const date = new Date(dateStr)

  // 유효하지 않은 Date 체크
  if (isNaN(date.getTime())) {
    console.warn(`[mapper] 날짜 파싱 실패: "${dateStr}"`)
    return null
  }

  return date
}

// ─────────────────────────────────────────────
// 품목(InvoiceItem) 매핑
// ─────────────────────────────────────────────

/**
 * Notion Items 페이지 응답을 InvoiceItem 도메인 객체로 변환합니다.
 *
 * amount 처리 로직:
 * 1. `금액`(formula) 속성에서 읽기 시도
 * 2. formula 값이 없거나 0이면 `수량 × 단가`로 보정
 * 3. 수량/단가가 없으면 0으로 방어 처리
 *
 * @param page - Notion 페이지 응답 (PageObjectResponse)
 * @param index - 품목 순번 (1부터 시작, relation 순서 기준)
 * @returns InvoiceItem 도메인 객체
 */
export function mapNotionItemToInvoiceItem(
  page: PageObjectResponse,
  index: number
): InvoiceItem {
  // @notionhq/client의 PageObjectResponse는 properties가 Record<string, PropertyItemObjectResponse>이므로
  // 직접 캐스팅하여 우리 도메인 타입으로 접근합니다.
  const props = page.properties as unknown as NotionItemPageProperties

  // 품명 추출 (title 속성)
  const name = props.항목명?.title?.[0]?.plain_text?.trim() ?? ''

  // 수량 (방어적: null/undefined → 0)
  const quantity = props.수량?.number ?? 0

  // 단가 (방어적: null/undefined → 0)
  const unitPrice = props.단가?.number ?? 0

  // 금액: formula에서 읽기 시도, 없으면 수량 × 단가 보정
  let amount: number
  const formulaAmount = readAmountFromFormula(props.금액)

  if (formulaAmount !== null && formulaAmount > 0) {
    amount = formulaAmount
  } else {
    // formula 값 누락 또는 0 → 보정 계산
    amount = quantity * unitPrice
    if (formulaAmount === null) {
      console.warn(
        `[mapper] 품목 "${name}"의 금액(formula) 누락. 수량(${quantity}) × 단가(${unitPrice}) = ${amount}으로 보정합니다.`
      )
    }
  }

  return {
    id: index,
    name,
    quantity,
    unitPrice,
    amount,
  }
}

// ─────────────────────────────────────────────
// 견적서(Invoice) 매핑
// ─────────────────────────────────────────────

/**
 * Notion Invoices 페이지 응답과 품목 목록을 Invoice 도메인 객체로 변환합니다.
 *
 * 총액 처리:
 * - 품목 금액 합계를 계산하여 `total`로 사용합니다.
 * - Notion `총금액`(number) 속성과 비교하여 불일치 시 경고 로깅합니다.
 * - 부가세는 적용하지 않습니다.
 *
 * @param page - Notion 견적서 페이지 응답 (PageObjectResponse)
 * @param items - 변환된 품목 목록
 * @returns Invoice 도메인 객체
 */
export function mapNotionPageToInvoice(
  page: PageObjectResponse,
  items: InvoiceItem[]
): Invoice {
  const props = page.properties as unknown as NotionInvoicePageProperties

  // 견적서 번호 (title)
  const invoiceNumber = props.견적서번호?.title?.[0]?.plain_text?.trim() ?? ''

  // 클라이언트명 (rich_text)
  const clientName =
    props.클라이언트명?.rich_text?.[0]?.plain_text?.trim() ?? ''

  // 상태 (status 타입 — select 아님)
  const statusName = props.상태?.status?.name
  const status = mapNotionStatus(statusName)

  // 날짜 파싱
  const createdAt = parseNotionDate(props.발행일?.date?.start) ?? new Date(0)
  const expiresAt = parseNotionDate(props.유효기간?.date?.start) ?? new Date(0)

  if (!props.발행일?.date?.start) {
    console.warn(`[mapper] 견적서 "${invoiceNumber}"의 발행일이 없습니다.`)
  }
  if (!props.유효기간?.date?.start) {
    console.warn(`[mapper] 견적서 "${invoiceNumber}"의 유효기간이 없습니다.`)
  }

  // 품목 금액 합계 = 총액 (부가세 미적용)
  const calculatedTotal = items.reduce((sum, item) => sum + item.amount, 0)

  // Notion 총금액(number)과 비교 — 불일치 시 경고 로깅
  const notionTotal = props.총금액?.number
  if (
    notionTotal !== null &&
    notionTotal !== undefined &&
    notionTotal !== calculatedTotal
  ) {
    console.warn(
      `[mapper] 견적서 "${invoiceNumber}" 총액 불일치: ` +
        `Notion 총금액=${notionTotal.toLocaleString()}원, ` +
        `품목 합계=${calculatedTotal.toLocaleString()}원. ` +
        `품목 합계를 우선합니다.`
    )
  }

  return {
    id: page.id,
    invoiceNumber,
    createdAt,
    expiresAt,
    status,
    supplier: getSupplierFromEnv(),
    client: { name: clientName },
    items,
    total: calculatedTotal,
  }
}

// ─────────────────────────────────────────────
// 목록 요약(InvoiceSummary) 매핑
// ─────────────────────────────────────────────

/**
 * Notion Invoices 페이지 응답을 InvoiceSummary 도메인 객체로 변환합니다.
 *
 * 목록 조회에서는 품목(Items) DB를 조회하지 않으므로,
 * `total`은 Notion `총금액`(number) 속성 값을 직접 사용합니다.
 *
 * @param page - Notion 견적서 페이지 응답 (PageObjectResponse)
 * @returns InvoiceSummary 도메인 객체
 */
export function mapNotionPageToInvoiceSummary(
  page: PageObjectResponse
): InvoiceSummary {
  const props = page.properties as unknown as NotionInvoicePageProperties

  // 견적서 번호
  const invoiceNumber = props.견적서번호?.title?.[0]?.plain_text?.trim() ?? ''

  // 클라이언트명
  const clientName =
    props.클라이언트명?.rich_text?.[0]?.plain_text?.trim() ?? ''

  // 상태
  const status = mapNotionStatus(props.상태?.status?.name)

  // 발행일
  const createdAt = parseNotionDate(props.발행일?.date?.start) ?? new Date(0)

  // 총금액 (목록에서는 Notion 저장값 사용, null이면 0)
  const total = props.총금액?.number ?? 0

  return {
    id: page.id,
    invoiceNumber,
    clientName,
    total,
    createdAt,
    status,
  }
}
