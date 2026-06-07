/**
 * 견적서 더미 데이터
 *
 * Phase 2(UI/UX 완성) 동안 실제 Notion 연동(Phase 3) 전까지 사용하는 목 데이터입니다.
 * 도메인 타입(`@/lib/types`)과 정확히 일치하며, 정상/빈 품목/만료/다양한 상태 등
 * 엣지 케이스 검증용 샘플을 포함합니다.
 *
 * 실데이터 연동(Task 007) 시 이 모듈은 Notion 조회 함수로 대체됩니다.
 */

import {
  InvoiceStatus,
  type Invoice,
  type InvoiceItem,
  type InvoiceSummary,
  type Supplier,
} from '@/lib/types'

// ─────────────────────────────────────────────
// 공급자 더미 (실제로는 환경변수 SUPPLIER_*에서 주입)
// ─────────────────────────────────────────────

const MOCK_SUPPLIER: Supplier = {
  name: '스튜디오 메이커',
  businessNumber: '123-45-67890',
  address: '서울특별시 강남구 테헤란로 123, 4층',
  contactName: '김공급',
  contactEmail: 'contact@studio-maker.example',
}

// ─────────────────────────────────────────────
// 품목 생성 헬퍼 (amount = quantity × unitPrice 정합성 보장)
// ─────────────────────────────────────────────

function createItem(
  id: number,
  name: string,
  quantity: number,
  unitPrice: number
): InvoiceItem {
  return { id, name, quantity, unitPrice, amount: quantity * unitPrice }
}

/** 품목 금액 합계 = 총액 (부가세 미적용) */
function sumTotal(items: InvoiceItem[]): number {
  return items.reduce((acc, item) => acc + item.amount, 0)
}

// ─────────────────────────────────────────────
// 더미 견적서 정의
// ─────────────────────────────────────────────

function buildInvoice(params: {
  id: string
  invoiceNumber: string
  clientName: string
  createdAt: string
  expiresAt: string
  status: InvoiceStatus
  items: InvoiceItem[]
}): Invoice {
  return {
    id: params.id,
    invoiceNumber: params.invoiceNumber,
    createdAt: new Date(params.createdAt),
    expiresAt: new Date(params.expiresAt),
    status: params.status,
    supplier: MOCK_SUPPLIER,
    client: { name: params.clientName },
    items: params.items,
    total: sumTotal(params.items),
  }
}

const MOCK_INVOICES: Invoice[] = [
  // 정상 케이스 — 대기 상태, 다중 품목
  buildInvoice({
    id: 'inv-2026-001',
    invoiceNumber: 'INV-2026-001',
    clientName: '(주)블루웨이브',
    createdAt: '2026-05-20',
    expiresAt: '2026-06-30',
    status: InvoiceStatus.PENDING,
    items: [
      createItem(1, '브랜드 로고 디자인', 1, 1500000),
      createItem(2, '웹사이트 메인 페이지 UI', 1, 2200000),
      createItem(3, '반응형 서브 페이지', 5, 350000),
    ],
  }),
  // 정상 케이스 — 승인 상태
  buildInvoice({
    id: 'inv-2026-002',
    invoiceNumber: 'INV-2026-002',
    clientName: '그린테이블 카페',
    createdAt: '2026-05-28',
    expiresAt: '2026-07-15',
    status: InvoiceStatus.APPROVED,
    items: [
      createItem(1, '메뉴판 디자인', 2, 400000),
      createItem(2, '인스타그램 콘텐츠 제작', 10, 80000),
    ],
  }),
  // 정상 케이스 — 거절 상태
  buildInvoice({
    id: 'inv-2026-003',
    invoiceNumber: 'INV-2026-003',
    clientName: '한빛출판사',
    createdAt: '2026-04-10',
    expiresAt: '2026-05-10',
    status: InvoiceStatus.REJECTED,
    items: [createItem(1, '도서 표지 일러스트', 3, 600000)],
  }),
  // 엣지 케이스 — 빈 품목 목록 (총액 0)
  buildInvoice({
    id: 'inv-2026-004',
    invoiceNumber: 'INV-2026-004',
    clientName: '미정 클라이언트',
    createdAt: '2026-06-01',
    expiresAt: '2026-06-20',
    status: InvoiceStatus.PENDING,
    items: [],
  }),
  // 엣지 케이스 — 만료된 견적 (expiresAt가 기준일 2026-06-07 이전)
  buildInvoice({
    id: 'inv-2026-005',
    invoiceNumber: 'INV-2026-005',
    clientName: '오렌지마케팅',
    createdAt: '2026-03-15',
    expiresAt: '2026-04-15',
    status: InvoiceStatus.APPROVED,
    items: [
      createItem(1, '광고 배너 디자인', 4, 250000),
      createItem(2, '랜딩 페이지 제작', 1, 1800000),
    ],
  }),
]

// ─────────────────────────────────────────────
// 조회 헬퍼
// ─────────────────────────────────────────────

/**
 * ID로 더미 견적서를 조회합니다.
 *
 * @param id - 견적서 ID
 * @returns 일치하는 견적서, 없으면 null
 */
export function getMockInvoice(id: string): Invoice | null {
  return MOCK_INVOICES.find(invoice => invoice.id === id) ?? null
}

/**
 * 더미 견적서 목록 요약을 반환합니다. (목록 페이지용)
 *
 * @returns 견적서 요약 배열
 */
export function getMockInvoiceSummaries(): InvoiceSummary[] {
  return MOCK_INVOICES.map(invoice => ({
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    clientName: invoice.client.name,
    total: invoice.total,
    createdAt: invoice.createdAt,
    status: invoice.status,
  }))
}

/** 전체 더미 견적서 배열 (테스트/스토리 용도) */
export { MOCK_INVOICES }
