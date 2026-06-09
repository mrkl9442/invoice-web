/**
 * 견적서 총액 요약 컴포넌트
 *
 * 견적서의 최종 총액만 강조하여 표시합니다.
 * 부가세(VAT) 행은 포함하지 않습니다. (부가세 미적용 서비스)
 */

import { formatCurrency } from '@/lib/format'
import { Card, CardContent } from '@/components/ui/card'

interface InvoiceSummaryTotalProps {
  total: number
}

export function InvoiceSummaryTotal({ total }: InvoiceSummaryTotalProps) {
  return (
    /* 모든 섹션 카드와 동일한 rounded-xl/border/shadow-sm/패딩 규칙 적용 */
    <Card className="print-avoid-break">
      <CardContent>
        {/* 총액 행 */}
        <div className="flex items-center justify-between">
          <span className="text-foreground text-base font-semibold">총액</span>
          <span
            className="text-foreground text-2xl font-bold tabular-nums"
            aria-label={`총액 ${formatCurrency(total)}`}
          >
            {formatCurrency(total)}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
