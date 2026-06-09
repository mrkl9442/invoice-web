/**
 * 견적서 품목 테이블 컴포넌트
 *
 * 견적서의 품목 목록(품명, 수량, 단가, 금액)을 테이블 형태로 표시합니다.
 * 빈 배열이 전달되면 안내 메시지를 표시합니다.
 * 수량·단가·금액은 우측 정렬, 단가와 금액은 formatCurrency로 포맷합니다.
 */

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/format'
import type { InvoiceItem } from '@/lib/types'

interface ItemTableProps {
  items: InvoiceItem[]
}

export function ItemTable({ items }: ItemTableProps) {
  return (
    <Card className="print-avoid-break">
      <CardHeader>
        <CardTitle className="text-base">품목 목록</CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <Table aria-label="견적서 품목 목록">
          <TableHeader>
            {/* 헤더 행: hover 없이 배경 고정 */}
            <TableRow className="hover:bg-transparent">
              <TableHead
                scope="col"
                className="text-muted-foreground pl-6 text-xs font-medium tracking-wide uppercase"
              >
                품명
              </TableHead>
              <TableHead
                scope="col"
                className="text-muted-foreground text-right text-xs font-medium tracking-wide uppercase"
              >
                수량
              </TableHead>
              <TableHead
                scope="col"
                className="text-muted-foreground text-right text-xs font-medium tracking-wide uppercase"
              >
                단가
              </TableHead>
              <TableHead
                scope="col"
                className="text-muted-foreground pr-6 text-right text-xs font-medium tracking-wide uppercase"
              >
                금액
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              /* 빈 품목 안내 행 */
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-muted-foreground h-24 text-center"
                >
                  품목이 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              items.map(item => (
                /* 품목 행: 부드러운 hover 배경 전환 */
                <TableRow
                  key={item.id}
                  className="hover:bg-muted/50 transition-colors"
                >
                  <TableCell className="pl-6 font-medium">
                    {item.name}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-right tabular-nums">
                    {formatCurrency(item.unitPrice)}
                  </TableCell>
                  <TableCell className="pr-6 text-right font-medium tabular-nums">
                    {formatCurrency(item.amount)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
