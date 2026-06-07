import type { Metadata } from 'next'

import { Container } from '@/components/layout/container'
import { InvoiceList } from '@/components/invoice/invoice-list'
import { getMockInvoiceSummaries } from '@/lib/mock/invoice'

export const metadata: Metadata = {
  title: '견적서 목록',
  description: '발행된 견적서 목록을 확인하고 공유 링크를 복사할 수 있습니다.',
}

/**
 * 견적서 목록 페이지
 * - 작성자 전용 경로 (추후 접근 제어 추가 예정)
 * - 견적서 목록 조회 (F004, 현재는 더미 데이터 / Phase 3에서 Notion 연동)
 * - 각 견적서 공유 링크 복사 (F005, 동작은 Phase 3)
 */
export default async function InvoicesPage() {
  const invoices = getMockInvoiceSummaries()

  return (
    <main className="min-h-screen py-8">
      <Container size="lg">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">견적서 목록</h1>
          <p className="text-muted-foreground text-sm">
            발행된 견적서를 확인하고 공유 링크를 복사하세요.
          </p>
        </div>

        <div className="mt-8">
          <InvoiceList invoices={invoices} />
        </div>
      </Container>
    </main>
  )
}
