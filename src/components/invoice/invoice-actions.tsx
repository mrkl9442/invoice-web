'use client'

/**
 * 견적서 액션 버튼 컴포넌트 (상세 페이지)
 *
 * PDF 다운로드(F003) 및 링크 복사(F005) 버튼을 제공합니다.
 * - PDF: 캡처 대상(`captureTargetId`) DOM을 html2canvas로 캡처해 A4 PDF로 저장.
 *   로딩 상태 표시·중복 클릭 방지·성공/실패 토스트를 처리합니다.
 * - 링크 복사: 공통 `CopyLinkButton`을 사용합니다.
 * 인쇄/PDF 캡처 시 숨겨집니다(no-print).
 */

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { CopyLinkButton } from '@/components/invoice/copy-link-button'
import { generateInvoicePdf } from '@/lib/pdf/generate-pdf'
import { cn } from '@/lib/utils'

interface InvoiceActionsProps {
  /** 견적서 고유 ID (링크 복사용) */
  invoiceId: string
  /** 견적 번호 (PDF 파일명에 사용) */
  invoiceNumber: string
  /** PDF 캡처 대상 요소의 DOM id (기본: "invoice-print-area") */
  captureTargetId?: string
  className?: string
}

export function InvoiceActions({
  invoiceId,
  invoiceNumber,
  captureTargetId = 'invoice-print-area',
  className,
}: InvoiceActionsProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  async function handleDownloadPdf() {
    // 로딩 중 중복 클릭 방지
    if (isGenerating) return

    const target = document.getElementById(captureTargetId)
    if (!target) {
      toast.error('PDF로 변환할 견적서 영역을 찾을 수 없습니다.')
      return
    }

    setIsGenerating(true)
    const toastId = toast.loading('PDF를 생성하는 중입니다...')
    try {
      await generateInvoicePdf(target, `견적서_${invoiceNumber}.pdf`)
      toast.success('PDF 다운로드가 완료되었습니다.', { id: toastId })
    } catch (error) {
      console.error('PDF 생성 실패:', error)
      toast.error('PDF 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.', {
        id: toastId,
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div
      className={cn('no-print flex items-center gap-2 print:hidden', className)}
      role="group"
      aria-label="견적서 액션"
    >
      {/* PDF 다운로드 버튼 (F003) */}
      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={handleDownloadPdf}
        disabled={isGenerating}
        aria-label="PDF 다운로드"
        aria-busy={isGenerating}
      >
        {isGenerating ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-4" aria-hidden="true" />
        )}
        {isGenerating ? '생성 중...' : 'PDF 다운로드'}
      </Button>

      {/* 링크 복사 버튼 (F005) */}
      <CopyLinkButton invoiceId={invoiceId} variant="outline" size="sm" />
    </div>
  )
}
