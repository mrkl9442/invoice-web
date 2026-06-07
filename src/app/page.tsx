import { redirect } from 'next/navigation'

/**
 * 루트 경로 접근 시 견적서 목록 페이지로 리다이렉트
 * - 작성자: /invoices 로 이동
 * - 클라이언트: 공유받은 /invoice/[id] 링크로 직접 접근
 */
export default function RootPage() {
  redirect('/invoices')
}
