/**
 * Notion 데이터 레이어 공개 API 배럴 (서버 전용)
 *
 * 외부에서는 이 파일을 통해서만 Notion 데이터 레이어에 접근합니다.
 * 내부 구현 모듈(client, queries, mapper, errors)은 직접 import하지 마세요.
 *
 * @example
 * import { getInvoice, queryInvoiceSummaries } from '@/lib/notion'
 */

// ─────────────────────────────────────────────
// 공개 데이터 조회 함수
// ─────────────────────────────────────────────

/**
 * 페이지 ID로 단일 견적서 조회 (품목 포함)
 * @see queries.ts#getInvoicePage
 */
export { getInvoicePage as getInvoice } from './queries'

/**
 * 견적서 목록 조회 (요약)
 * @see queries.ts#queryInvoiceSummaries
 */
export { queryInvoiceSummaries } from './queries'

// ─────────────────────────────────────────────
// 공개 오류 타입 (UI 레이어에서 catch 분기 용도)
// ─────────────────────────────────────────────

export {
  InvoiceNotFoundError,
  NotionApiError,
  InvalidInvoiceDataError,
  isInvoiceNotFoundError,
  isNotionApiError,
  isInvalidInvoiceDataError,
  classifyNotionError,
} from './errors'
