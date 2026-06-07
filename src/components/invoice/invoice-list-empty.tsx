/**
 * 빈 견적서 목록 안내 컴포넌트
 *
 * 견적서가 하나도 없을 때 표시되는 안내 UI입니다.
 * 아이콘과 안내 메시지를 중앙 정렬하여 표시합니다.
 */

import { FileX } from 'lucide-react'

export function InvoiceListEmpty() {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-16 text-center"
      role="status"
      aria-label="견적서 없음"
    >
      {/* 빈 상태 아이콘 */}
      <div className="bg-muted flex size-16 items-center justify-center rounded-full">
        <FileX
          className="text-muted-foreground size-8"
          aria-hidden="true"
          strokeWidth={1.5}
        />
      </div>

      {/* 안내 메시지 */}
      <div className="space-y-1">
        <p className="text-foreground text-base font-medium">
          발행된 견적서가 없습니다
        </p>
        <p className="text-muted-foreground text-sm">
          Notion에서 견적서를 작성하면 이곳에 표시됩니다.
        </p>
      </div>
    </div>
  )
}
