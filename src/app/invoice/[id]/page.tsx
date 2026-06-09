import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { InvoiceDetail } from '@/components/invoice/invoice-detail'
import { getInvoice, isInvoiceNotFoundError } from '@/lib/notion'
import { clientEnv } from '@/lib/env'

/**
 * ISR 재검증 주기 (초)
 * 상세 페이지는 승인 상태 변경 등이 발생할 수 있으므로 60초마다 재검증합니다.
 */
export const revalidate = 60

interface InvoicePageProps {
  params: Promise<{ id: string }>
}

/**
 * 요청 단위 견적서 조회 (중복 호출 방지)
 *
 * `generateMetadata`와 페이지 본문이 같은 요청에서 동일 견적서를 조회하므로
 * React `cache()`로 감싸 Notion API 호출을 1회로 dedupe합니다.
 */
const getInvoiceCached = cache(getInvoice)

export async function generateMetadata({
  params,
}: InvoicePageProps): Promise<Metadata> {
  const { id } = await params

  /** 사이트 베이스 URL (OG url 조합용) */
  const baseUrl =
    clientEnv.NEXT_PUBLIC_BASE_URL ?? 'https://invoice.example.com'

  try {
    const invoice = await getInvoiceCached(id)
    const title = `견적서 ${invoice.invoiceNumber}`
    const description = `${invoice.client.name} 견적서 — 상세 내용을 확인하고 PDF로 다운로드할 수 있습니다.`

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${baseUrl}/invoice/${id}`,
        type: 'website',
      },
    }
  } catch {
    // 조회 실패 시 기본 메타데이터 (본문에서 notFound/error 분기 처리)
    return {
      title: '견적서를 찾을 수 없습니다',
    }
  }
}

/**
 * 견적서 상세 페이지
 * - 공개 접근 가능 (인증 불필요)
 * - Notion API로 페이지 ID 기반 견적서 데이터 조회 (F001)
 * - 견적서 내용 웹 렌더링 (F002, F011)
 * - PDF 다운로드 / 공유 링크 복사 (F003, F005)
 */
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = await params

  // UUID 형식이 아니면 Notion API 호출 없이 바로 not-found
  if (!UUID_REGEX.test(id)) {
    notFound()
  }

  let invoice
  try {
    invoice = await getInvoiceCached(id)
  } catch (error) {
    // 존재하지 않는 견적서 ID → not-found 화면 (F010)
    if (isInvoiceNotFoundError(error)) {
      notFound()
    }
    // 그 외(Notion API 오류 등)는 error.tsx로 전파 (F010)
    throw error
  }

  return (
    <main className="min-h-screen">
      <InvoiceDetail invoice={invoice} />
    </main>
  )
}
