import type { Metadata } from 'next'

import { Container } from '@/components/layout/container'
import { InvoiceList } from '@/components/invoice/invoice-list'
import { queryInvoiceSummaries } from '@/lib/notion'

export const revalidate = 60

export const metadata: Metadata = {
  title: '견적서 목록',
  description: '발행된 견적서 목록을 확인하고 공유 링크를 복사할 수 있습니다.',
}

export default async function InvoicesPage() {
  const invoices = await queryInvoiceSummaries()

  return (
    <main className="min-h-screen py-8">
      <Container size="md">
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
