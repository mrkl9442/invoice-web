import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { InvoiceDetail } from '@/components/invoice/invoice-detail'
import { getMockInvoice } from '@/lib/mock/invoice'

interface InvoicePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: InvoicePageProps): Promise<Metadata> {
  const { id } = await params
  const invoice = getMockInvoice(id)

  if (!invoice) {
    return {
      title: '견적서를 찾을 수 없습니다',
    }
  }

  return {
    title: `견적서 ${invoice.invoiceNumber}`,
    description: `${invoice.client.name} 견적서 — 상세 내용을 확인하고 PDF로 다운로드할 수 있습니다.`,
  }
}

/**
 * 견적서 상세 페이지
 * - 공개 접근 가능 (인증 불필요)
 * - 견적서 데이터 조회 (F001, 현재는 더미 데이터 / Phase 3에서 Notion 연동)
 * - 견적서 내용 웹 렌더링 (F002, F011)
 * - PDF 다운로드 / 공유 링크 복사 버튼 배치 (F003, F005, 동작은 Phase 3)
 */
export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = await params
  const invoice = getMockInvoice(id)

  // 존재하지 않는 견적서 ID → not-found 화면 (F010)
  if (!invoice) {
    notFound()
  }

  return (
    <main className="min-h-screen">
      <InvoiceDetail invoice={invoice} />
    </main>
  )
}
