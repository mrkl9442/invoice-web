/**
 * 견적서 상세 뷰 컴포넌트
 *
 * Invoice 데이터를 받아 전체 견적서 상세 화면을 구성합니다.
 * 메타 정보, 공급자/클라이언트, 품목 테이블, 총액 요약, 액션 버튼을 조합합니다.
 * 공급자/클라이언트는 데스크톱에서 2열, 모바일에서 1열 그리드로 배치됩니다.
 * print-area 클래스로 인쇄 영역을 지정합니다.
 */

import { Container } from '@/components/layout/container'
import { InvoiceMeta } from '@/components/invoice/invoice-meta'
import { InvoiceActions } from '@/components/invoice/invoice-actions'
import { SupplierSection } from '@/components/invoice/supplier-section'
import { ClientSection } from '@/components/invoice/client-section'
import { ItemTable } from '@/components/invoice/item-table'
import { InvoiceSummaryTotal } from '@/components/invoice/invoice-summary-total'
import { Separator } from '@/components/ui/separator'
import type { Invoice } from '@/lib/types'

interface InvoiceDetailProps {
  invoice: Invoice
}

export function InvoiceDetail({ invoice }: InvoiceDetailProps) {
  return (
    <Container size="md">
      <div className="print-area space-y-6 py-6">
        {/* 상단: 견적 메타 정보 + 액션 버튼 */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <InvoiceMeta invoice={invoice} />
          <InvoiceActions className="shrink-0" />
        </div>

        <Separator />

        {/* 공급자 / 클라이언트 정보: 데스크톱 2열, 모바일 1열 */}
        <section
          aria-label="거래 당사자 정보"
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <SupplierSection supplier={invoice.supplier} />
          <ClientSection client={invoice.client} />
        </section>

        {/* 품목 테이블 */}
        <section aria-label="견적 품목">
          <ItemTable items={invoice.items} />
        </section>

        {/* 총액 요약 */}
        <section aria-label="견적 총액">
          <InvoiceSummaryTotal total={invoice.total} />
        </section>
      </div>
    </Container>
  )
}
