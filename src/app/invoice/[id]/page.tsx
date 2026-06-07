import type { Metadata } from 'next'

interface InvoicePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: InvoicePageProps): Promise<Metadata> {
  const { id } = await params
  return {
    title: `견적서 #${id}`,
    description: '견적서 상세 내용을 확인하고 PDF로 다운로드할 수 있습니다.',
  }
}

/**
 * 견적서 상세 페이지
 * - 공개 접근 가능 (인증 불필요)
 * - Notion API로 페이지 ID 기반 견적서 데이터 조회 (F001)
 * - 견적서 내용 웹 렌더링 (F002, F011)
 * - PDF 다운로드 (F003)
 * - 공유 링크 복사 (F005)
 */
export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = await params

  return (
    <main className="min-h-screen">
      {/* TODO: Notion API로 견적서 데이터 조회 후 렌더링 */}
      <p>견적서 ID: {id}</p>
    </main>
  )
}
