import { Container } from '@/components/layout/container'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * 견적서 목록 페이지 로딩 스켈레톤
 * - Notion 데이터베이스 목록 조회(F004) 대기 중 표시되는 골격 UI
 * - 목록 헤더 / 견적서 행(견적 번호·클라이언트명·금액·작성일·상태) 자리 표시
 */
export default function Loading() {
  return (
    <main className="min-h-screen py-8">
      <Container size="lg">
        {/* 페이지 제목 영역 */}
        <Skeleton className="h-8 w-40" />

        {/* 목록 테이블 영역 */}
        <div className="mt-8 space-y-3">
          {/* 테이블 헤더 */}
          <Skeleton className="h-10 w-full" />
          {/* 견적서 행 */}
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      </Container>
    </main>
  )
}
