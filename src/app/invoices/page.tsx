import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '견적서 목록',
  description: '발행된 견적서 목록을 확인하고 공유 링크를 복사할 수 있습니다.',
}

/**
 * 견적서 목록 페이지
 * - 작성자 전용 경로 (추후 접근 제어 추가 예정)
 * - Notion 데이터베이스 전체 목록 조회 (F004)
 * - 각 견적서 공유 링크 복사 (F005)
 */
export default async function InvoicesPage() {
  return (
    <main className="min-h-screen">
      {/* TODO: Notion 데이터베이스에서 견적서 목록 조회 후 렌더링 */}
      <p>견적서 목록</p>
    </main>
  )
}
