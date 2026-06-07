/**
 * 견적서 도메인 핵심 타입 정의
 *
 * Notion API 원시 응답을 파싱한 후 애플리케이션 전체에서 사용하는 내부 도메인 타입입니다.
 * Notion 원시 응답 타입은 `@/lib/types/notion`을 참조하세요.
 */

// ─────────────────────────────────────────────
// 견적 상태 (InvoiceStatus)
// ─────────────────────────────────────────────

/**
 * 견적서 상태 enum
 * - PENDING: 대기 (클라이언트가 아직 응답하지 않은 상태)
 * - APPROVED: 승인 (클라이언트가 견적을 수락한 상태)
 * - REJECTED: 거절 (클라이언트가 견적을 거절한 상태)
 *
 * enum 값(pending/approved/rejected)은 내부 식별자이며,
 * Notion select 옵션명(대기/승인/거절)과의 매핑은 `@/lib/types/notion`의
 * NOTION_STATUS_VALUES를 참조하세요.
 */
export enum InvoiceStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * 견적 상태별 한국어 표시 라벨
 * UI에서 상태 배지(StatusBadge) 텍스트로 사용합니다.
 * Notion select 옵션명과 동일하게 맞춥니다.
 */
export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  [InvoiceStatus.PENDING]: '대기',
  [InvoiceStatus.APPROVED]: '승인',
  [InvoiceStatus.REJECTED]: '거절',
}

/**
 * 견적 상태별 shadcn/ui Badge variant 매핑
 * StatusBadge 컴포넌트(Task 003)에서 사용합니다.
 */
export const INVOICE_STATUS_BADGE_VARIANTS: Record<
  InvoiceStatus,
  'secondary' | 'default' | 'destructive'
> = {
  [InvoiceStatus.PENDING]: 'secondary',
  [InvoiceStatus.APPROVED]: 'default',
  [InvoiceStatus.REJECTED]: 'destructive',
}

// ─────────────────────────────────────────────
// 공급자 정보 (Supplier)
// ─────────────────────────────────────────────

/**
 * 공급자 정보
 * 견적서를 발행하는 1인 프리랜서 또는 소규모 사업자의 정보입니다.
 * 환경변수 또는 Notion 속성에서 결합하여 구성합니다.
 */
export interface Supplier {
  /** 상호 (사업자명 또는 개인 이름) */
  name: string
  /** 사업자등록번호 */
  businessNumber: string
  /** 사업장 주소 */
  address: string
  /** 담당자명 */
  contactName: string
  /** 담당자 이메일 */
  contactEmail: string
}

// ─────────────────────────────────────────────
// 클라이언트 정보 (Client)
// ─────────────────────────────────────────────

/**
 * 클라이언트(고객) 정보
 * 견적서를 수령하는 고객의 정보입니다.
 * 실제 Notion DB에는 `클라이언트명`(단일 텍스트)만 존재하므로 name만 포함합니다.
 */
export interface Client {
  /** 회사명 또는 성명 (Notion `클라이언트명`) */
  name: string
}

// ─────────────────────────────────────────────
// 견적서 품목 (InvoiceItem)
// ─────────────────────────────────────────────

/**
 * 견적서 품목 (라인 아이템)
 * Notion 하위 블록(테이블) 또는 속성에서 파싱합니다.
 * amount는 quantity × unitPrice로 계산되며, 파싱 시 검증합니다.
 */
export interface InvoiceItem {
  /** 항목 순번 (1부터 시작, 매퍼가 relation 순서대로 부여) */
  id: number
  /** 품명 */
  name: string
  /** 수량 */
  quantity: number
  /** 단가 (원 단위) */
  unitPrice: number
  /** 금액 = 수량 × 단가 */
  amount: number
}

// ─────────────────────────────────────────────
// 견적서 (Invoice)
// ─────────────────────────────────────────────

/**
 * 견적서 도메인 타입 (내부 표현)
 * Notion API 응답을 파싱한 결과물로, 애플리케이션 전체에서 사용합니다.
 * Notion 원시 응답 → 이 타입으로의 변환은 `src/lib/notion/mapper.ts`(Task 006)에서 담당합니다.
 */
export interface Invoice {
  /** Notion 페이지 고유 ID (UUID 형식) */
  id: string
  /** 견적 번호 (Notion `견적서번호`, 예: "INV-2026-001") */
  invoiceNumber: string
  /** 작성일 (Notion `발행일`) */
  createdAt: Date
  /** 유효기간 (Notion `유효기간`) */
  expiresAt: Date
  /** 견적 상태 (Notion `상태`) */
  status: InvoiceStatus
  /** 공급자 정보 (환경변수에서 주입) */
  supplier: Supplier
  /** 클라이언트 정보 */
  client: Client
  /** 품목 목록 (Notion `항목` relation으로 연결된 Items DB 페이지들) */
  items: InvoiceItem[]
  /** 총액 (Notion `총금액`, 부가세 미적용 · 품목 금액 합계와 동일) */
  total: number
}

// ─────────────────────────────────────────────
// 목록 조회용 요약 타입 (InvoiceSummary)
// ─────────────────────────────────────────────

/**
 * 견적서 목록 페이지에서 사용하는 요약 타입
 * 전체 Invoice 중 목록에 필요한 필드만 포함합니다. (F004)
 * Notion 데이터베이스 쿼리 결과를 파싱하여 생성합니다.
 */
export interface InvoiceSummary {
  /** Notion 페이지 고유 ID */
  id: string
  /** 견적 번호 */
  invoiceNumber: string
  /** 클라이언트명 */
  clientName: string
  /** 총액 */
  total: number
  /** 작성일 */
  createdAt: Date
  /** 견적 상태 */
  status: InvoiceStatus
}
