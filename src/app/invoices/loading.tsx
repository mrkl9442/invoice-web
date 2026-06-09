import { Container } from '@/components/layout/container'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * 견적서 목록 페이지 로딩 스켈레톤
 *
 * 실제 InvoicesPage 레이아웃과 정합:
 * - 페이지 제목(h1) + 설명(p) 영역
 * - 테이블 헤더 행
 * - 견적서 데이터 행 (견적번호 · 클라이언트명 · 금액 · 작성일 · 상태 · 액션)
 */
export default function Loading() {
  return (
    <main className="min-h-screen py-8">
      <Container size="md">
        {/* 페이지 제목 영역: h1 + p (실제 페이지와 동일한 space-y-1) */}
        <div className="space-y-1">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-72" />
        </div>

        {/* 목록 테이블 영역 */}
        <div className="mt-8">
          {/* 테이블 컨테이너: 실제 테이블의 rounded-xl border 상자와 정합 */}
          <div className="overflow-hidden rounded-xl border">
            {/* 테이블 헤더 행 */}
            <div className="border-b px-6 py-3">
              <Skeleton className="h-4 w-full" />
            </div>
            {/* 견적서 데이터 행: 6행 */}
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 border-b px-6 py-4 last:border-b-0"
              >
                {/* 견적번호 */}
                <Skeleton className="h-4 w-24" />
                {/* 클라이언트명 */}
                <Skeleton className="h-4 flex-1" />
                {/* 금액 */}
                <Skeleton className="h-4 w-20" />
                {/* 작성일 */}
                <Skeleton className="h-4 w-24" />
                {/* 상태 배지 */}
                <Skeleton className="h-5 w-14 rounded-full" />
                {/* 액션 버튼 */}
                <Skeleton className="size-8 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </main>
  )
}
