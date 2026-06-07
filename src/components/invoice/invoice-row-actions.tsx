'use client'

/**
 * 견적서 목록 행 액션 버튼 컴포넌트
 *
 * 각 견적서 행(또는 카드)에 표시되는 액션 버튼입니다.
 * 현재는 링크 복사 버튼만 제공하며, 클릭 이벤트 전파를 방지합니다.
 * 실제 클립보드 복사 기능은 Phase 3에서 구현합니다.
 */

import { Copy } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface InvoiceRowActionsProps {
  invoiceId: string
  className?: string
}

export function InvoiceRowActions({
  invoiceId,
  className,
}: InvoiceRowActionsProps) {
  // TODO: Phase 3에서 invoiceId를 사용하여 클립보드 복사 URL 생성
  return (
    <div className={cn('flex items-center', className)}>
      {/* 링크 복사 버튼 */}
      {/* TODO: Phase 3에서 클립보드 복사 기능 구현 */}
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        aria-label={`견적서 ${invoiceId} 링크 복사`}
        onClick={e => {
          // 행 전체 클릭(라우팅) 이벤트 전파 방지
          e.stopPropagation()
          // TODO: Phase 3에서 클립보드 복사 기능 구현
        }}
      >
        <Copy className="size-4" aria-hidden="true" />
      </Button>
    </div>
  )
}
