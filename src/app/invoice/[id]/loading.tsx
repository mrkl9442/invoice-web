import { Container } from '@/components/layout/container'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * 견적서 상세 페이지 로딩 스켈레톤
 * - Notion 데이터 조회(F001) 대기 중 표시되는 골격 UI
 * - 메타 정보 / 공급자·클라이언트 정보 / 품목 테이블 / 합계 영역 자리 표시
 */
export default function Loading() {
  return (
    <main className="min-h-screen py-8">
      <Container size="md">
        {/* 메타 정보 영역 (견적 번호 / 작성일 / 상태 배지) */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>

        {/* 공급자 / 클라이언트 정보 영역 */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>

        {/* 품목 테이블 영역 */}
        <div className="mt-8 space-y-3">
          <Skeleton className="h-10 w-full" />
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-full" />
          ))}
        </div>

        {/* 합계 영역 (소계 / 부가세 / 총액) */}
        <div className="mt-6 flex flex-col items-end space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-6 w-48" />
        </div>

        {/* 액션 버튼 영역 (PDF 다운로드 / 링크 복사) */}
        <div className="mt-8 flex gap-3">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-32" />
        </div>
      </Container>
    </main>
  )
}
