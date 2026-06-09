import type { Metadata } from 'next'

import { Container } from '@/components/layout/container'
import { InvoiceList } from '@/components/invoice/invoice-list'
import { queryInvoiceSummaries } from '@/lib/notion'
import { clientEnv } from '@/lib/env'

// 목록 페이지는 상세 페이지보다 변경 빈도가 낮으므로 5분(300초) 캐싱
export const revalidate = 300

/** 사이트 베이스 URL (OG url 조합용) */
const baseUrl = clientEnv.NEXT_PUBLIC_BASE_URL ?? 'https://invoice.example.com'

export const metadata: Metadata = {
  title: '견적서 목록',
  description: '발행된 견적서 목록을 확인하고 공유 링크를 복사할 수 있습니다.',
  openGraph: {
    title: '견적서 목록',
    description:
      '발행된 견적서 목록을 확인하고 공유 링크를 복사할 수 있습니다.',
    url: `${baseUrl}/invoices`,
    type: 'website',
  },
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
