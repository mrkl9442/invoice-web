import { ErrorState } from '@/components/invoice/error-state'

/**
 * 404 페이지 - 존재하지 않는 견적서 접근 시 표시
 * F010: 오류 처리 및 안내
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <ErrorState
        title="견적서를 찾을 수 없습니다"
        description="유효하지 않은 링크이거나 만료된 견적서입니다. 주소를 다시 확인해 주세요."
        code="404"
        showHomeLink
      />
    </main>
  )
}
