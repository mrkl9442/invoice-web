/**
 * 견적 상태 배지 컴포넌트
 *
 * 견적 상태(대기/승인/거절)를 색상과 텍스트로 시각적으로 표시합니다.
 * shadcn/ui Badge 컴포넌트의 variant를 InvoiceStatus에 따라 자동 선택합니다.
 */

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  InvoiceStatus,
  INVOICE_STATUS_BADGE_VARIANTS,
  INVOICE_STATUS_LABELS,
} from '@/lib/types'

interface StatusBadgeProps {
  status: InvoiceStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant={INVOICE_STATUS_BADGE_VARIANTS[status]}
      className={cn(className)}
    >
      {INVOICE_STATUS_LABELS[status]}
    </Badge>
  )
}
