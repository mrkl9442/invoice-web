/**
 * 도메인 타입 단일 진입점
 *
 * 모든 타입은 `@/lib/types`에서 import합니다.
 *
 * @example
 * import type { Invoice, InvoiceStatus, Supplier, Client, InvoiceItem } from '@/lib/types'
 * import { INVOICE_STATUS_LABELS, INVOICE_STATUS_BADGE_VARIANTS } from '@/lib/types'
 */

// 견적서 도메인 핵심 타입 re-export
export type {
  Invoice,
  InvoiceSummary,
  Supplier,
  Client,
  InvoiceItem,
} from './invoice'

// 견적 상태 enum 및 매핑 상수 re-export
export {
  InvoiceStatus,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_BADGE_VARIANTS,
} from './invoice'

// Notion API 원시 응답 타입 re-export
export type {
  NotionRichTextItem,
  NotionDateValue,
  NotionSelectOption,
  NotionRelationItem,
  NotionTitleProperty,
  NotionRichTextProperty,
  NotionNumberProperty,
  NotionDateProperty,
  NotionSelectProperty,
  NotionStatusProperty,
  NotionCheckboxProperty,
  NotionEmailProperty,
  NotionPhoneNumberProperty,
  NotionUrlProperty,
  NotionRelationProperty,
  NotionFormulaProperty,
  NotionRollupProperty,
  NotionPropertyValue,
  NotionAmountProperty,
  NotionInvoicePageProperties,
  NotionItemPageProperties,
  NotionPageObject,
  NotionDatabaseQueryResponse,
  NotionStatusValue,
} from './notion'

// Notion 상태값 매핑 상수 re-export
export { NOTION_STATUS_VALUES } from './notion'
