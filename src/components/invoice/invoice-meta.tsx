/**
 * 견적서 메타 정보 컴포넌트
 *
 * 견적번호, 작성일, 유효기간, 상태를 표시합니다.
 * 유효기간이 지난 경우 "만료됨" 보조 표기를 추가합니다.
 */

import { CalendarDays, Clock } from 'lucide-react'

import { StatusBadge } from '@/components/invoice/status-badge'
import { formatDate, isExpired } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import type { Invoice } from '@/lib/types'

interface InvoiceMetaProps {
  invoice: Invoice
}

export function InvoiceMeta({ invoice }: InvoiceMetaProps) {
  const expired = isExpired(invoice.expiresAt)

  return (
    <div className="space-y-4">
      {/* 견적번호 및 상태 배지 */}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
          {invoice.invoiceNumber}
        </h1>
        <StatusBadge status={invoice.status} />
      </div>

      {/* 날짜 정보 */}
      <dl className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {/* 작성일 */}
        <div className="flex items-center gap-1.5">
          <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
          <dt className="text-foreground font-medium">작성일</dt>
          <dd>{formatDate(invoice.createdAt)}</dd>
        </div>

        {/* 유효기간 */}
        <div className="flex items-center gap-1.5">
          <Clock className="size-4 shrink-0" aria-hidden="true" />
          <dt className="text-foreground font-medium">유효기간</dt>
          <dd className="flex items-center gap-1.5">
            {formatDate(invoice.expiresAt)}
            {/* 만료된 경우 보조 표기 */}
            {expired && (
              <Badge
                variant="destructive"
                className="text-[10px]"
                aria-label="유효기간 만료됨"
              >
                만료됨
              </Badge>
            )}
          </dd>
        </div>
      </dl>
    </div>
  )
}
