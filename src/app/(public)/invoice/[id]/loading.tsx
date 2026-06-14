import { Container } from '@/components/layout/container'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'

/**
 * 견적서 상세 페이지 로딩 스켈레톤
 *
 * 실제 InvoiceDetail 레이아웃과 정합:
 * - 상단: InvoiceMeta(견적번호·상태·날짜) + InvoiceActions(PDF·링크복사)
 * - Separator
 * - 거래 당사자(공급자 / 클라이언트) 2열 그리드 (md:grid-cols-2)
 * - 품목 테이블 (헤더 + 데이터 행)
 * - 총액 요약 (우측 정렬)
 */
export default function Loading() {
  return (
    <main className="min-h-screen">
      <Container size="md">
        <div className="space-y-8 py-8">
          {/* 상단: 메타 정보 + 액션 버튼 */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* InvoiceMeta: 견적번호 + 상태 배지 + 날짜 */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Skeleton className="h-9 w-36" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <div className="flex flex-wrap gap-6">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>

            {/* InvoiceActions: PDF 다운로드 + 링크 복사 */}
            <div className="flex shrink-0 items-center gap-2">
              <Skeleton className="h-9 w-32 rounded-md" />
              <Skeleton className="h-9 w-24 rounded-md" />
            </div>
          </div>

          <Separator />

          {/* 거래 당사자 정보: 데스크톱 2열, 모바일 1열 */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* 공급자 섹션 */}
            <div className="space-y-3">
              <Skeleton className="h-4 w-20" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-56" />
              </div>
            </div>
            {/* 클라이언트 섹션 */}
            <div className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </div>

          {/* 품목 테이블 */}
          <div className="overflow-hidden rounded-xl border">
            {/* 헤더 행 */}
            <div className="border-b px-4 py-3">
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            {/* 품목 데이터 행 3개 */}
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 border-b px-4 py-4 last:border-b-0"
              >
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>

          {/* 총액 요약: 우측 정렬 */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex justify-between">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex justify-between pt-1">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-28" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </main>
  )
}
