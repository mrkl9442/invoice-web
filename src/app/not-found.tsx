import { Container } from '@/components/layout/container'
import { ErrorState } from '@/components/invoice/error-state'

/**
 * 404 페이지 - 존재하지 않는 견적서 접근 시 표시
 * F010: 오류 처리 및 안내
 */
export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center">
      <Container size="md">
        <ErrorState
          title="견적서를 찾을 수 없습니다"
          description="요청하신 견적서가 존재하지 않습니다. 링크를 다시 확인하거나 담당자에게 문의해 주세요."
          code="404"
          showHomeLink
        />
      </Container>
    </main>
  )
}
