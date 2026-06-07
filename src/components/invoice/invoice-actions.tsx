'use client'

/**
 * 견적서 액션 버튼 컴포넌트
 *
 * PDF 다운로드 및 링크 복사 버튼을 제공합니다.
 * 인쇄 시 숨겨집니다(no-print).
 * 실제 기능 구현은 Phase 3에서 담당합니다.
 */

import { Download, Copy } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface InvoiceActionsProps {
  className?: string
}

export function InvoiceActions({ className }: InvoiceActionsProps) {
  return (
    <div
      className={cn('no-print flex items-center gap-2', className)}
      role="group"
      aria-label="견적서 액션"
    >
      {/* PDF 다운로드 버튼 */}
      {/* TODO: Phase 3에서 PDF 다운로드 기능 구현 */}
      <Button
        variant="default"
        size="sm"
        onClick={() => {}}
        aria-label="PDF 다운로드"
      >
        <Download className="size-4" aria-hidden="true" />
        PDF 다운로드
      </Button>

      {/* 링크 복사 버튼 */}
      {/* TODO: Phase 3에서 클립보드 링크 복사 기능 구현 */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => {}}
        aria-label="링크 복사"
      >
        <Copy className="size-4" aria-hidden="true" />
        링크 복사
      </Button>
    </div>
  )
}
