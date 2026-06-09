'use client'

/**
 * 견적서 목록 행 액션 버튼 컴포넌트
 *
 * 각 견적서 행(또는 카드)에 표시되는 링크 복사 버튼입니다. (F005)
 * 공통 `CopyLinkButton`(아이콘 전용)을 사용하며, 행 전체 클릭(라우팅)
 * 이벤트 전파는 `CopyLinkButton` 내부에서 차단합니다.
 */

import { CopyLinkButton } from '@/components/invoice/copy-link-button'
import { cn } from '@/lib/utils'

interface InvoiceRowActionsProps {
  invoiceId: string
  /** 스크린리더용 aria-label 조합에 사용 (예: "견적서 INV-001 링크 복사") */
  invoiceNumber?: string
  className?: string
}

export function InvoiceRowActions({
  invoiceId,
  invoiceNumber,
  className,
}: InvoiceRowActionsProps) {
  // 견적 번호가 있으면 더 구체적인 스크린리더 레이블 제공
  const ariaLabel = invoiceNumber
    ? `견적서 ${invoiceNumber} 링크 복사`
    : '견적서 링크 복사'

  return (
    <div className={cn('flex items-center', className)}>
      <CopyLinkButton invoiceId={invoiceId} iconOnly ariaLabel={ariaLabel} />
    </div>
  )
}
