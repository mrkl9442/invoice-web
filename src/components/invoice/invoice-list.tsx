/**
 * 견적서 목록 컴포넌트
 *
 * 견적서 요약 목록을 표시합니다.
 * - 데스크톱(md 이상): shadcn Table로 표 형태 표시
 * - 모바일(md 미만): Card 목록으로 표시
 * 빈 배열이면 InvoiceListEmpty 컴포넌트를 렌더링합니다.
 * 각 항목은 /invoice/{id} 상세 페이지로 이동합니다.
 */

import Link from 'next/link'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/invoice/status-badge'
import { InvoiceRowActions } from '@/components/invoice/invoice-row-actions'
import { InvoiceListEmpty } from '@/components/invoice/invoice-list-empty'
import { formatCurrency, formatDate } from '@/lib/format'
import type { InvoiceSummary } from '@/lib/types'

interface InvoiceListProps {
  invoices: InvoiceSummary[]
}

export function InvoiceList({ invoices }: InvoiceListProps) {
  // 빈 목록 처리
  if (invoices.length === 0) {
    return <InvoiceListEmpty />
  }

  return (
    <>
      {/* ─── 데스크톱: 테이블 뷰 (md 이상) ─── */}
      <div className="hidden md:block" role="region" aria-label="견적서 목록">
        <div className="overflow-hidden rounded-xl border">
          <Table aria-label="견적서 목록 테이블">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead scope="col" className="pl-6">
                  견적번호
                </TableHead>
                <TableHead scope="col">클라이언트명</TableHead>
                <TableHead scope="col" className="text-right">
                  금액
                </TableHead>
                <TableHead scope="col">작성일</TableHead>
                <TableHead scope="col">상태</TableHead>
                <TableHead scope="col" className="pr-6 text-right">
                  액션
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map(invoice => (
                <TableRow key={invoice.id} className="group cursor-pointer">
                  {/* 견적번호 — Link로 감싸 접근성 확보 */}
                  <TableCell className="pl-6 font-medium">
                    <Link
                      href={`/invoice/${invoice.id}`}
                      className="text-primary underline-offset-4 hover:underline focus:underline focus:outline-none"
                      aria-label={`견적서 ${invoice.invoiceNumber} 상세 보기`}
                    >
                      {invoice.invoiceNumber}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {invoice.clientName}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(invoice.total)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(invoice.createdAt)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={invoice.status} />
                  </TableCell>
                  {/* 액션 셀: 이벤트 전파 방지는 InvoiceRowActions 내부에서 처리 */}
                  <TableCell className="pr-6 text-right">
                    <InvoiceRowActions invoiceId={invoice.id} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* ─── 모바일: 카드 목록 (md 미만) ─── */}
      <div
        className="block space-y-3 md:hidden"
        role="list"
        aria-label="견적서 목록"
      >
        {invoices.map(invoice => (
          <div key={invoice.id} role="listitem">
            <Card className="overflow-hidden py-0 transition-shadow hover:shadow-md">
              {/* 카드 상단: 링크 영역 (견적 정보) */}
              <Link
                href={`/invoice/${invoice.id}`}
                className="focus-visible:ring-ring block focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                aria-label={`견적서 ${invoice.invoiceNumber} 상세 보기`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {/* 견적번호 */}
                      <p className="text-foreground truncate font-semibold">
                        {invoice.invoiceNumber}
                      </p>
                      {/* 클라이언트명 */}
                      <p className="text-muted-foreground truncate text-sm">
                        {invoice.clientName}
                      </p>
                    </div>
                    <StatusBadge status={invoice.status} className="shrink-0" />
                  </div>

                  {/* 금액 및 작성일 */}
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-foreground font-medium tabular-nums">
                      {formatCurrency(invoice.total)}
                    </span>
                    <span className="text-muted-foreground">
                      {formatDate(invoice.createdAt)}
                    </span>
                  </div>
                </CardContent>
              </Link>

              {/* 카드 하단: 액션 영역 (링크 영역과 분리) */}
              <div className="border-t px-4 py-2">
                <InvoiceRowActions invoiceId={invoice.id} />
              </div>
            </Card>
          </div>
        ))}
      </div>
    </>
  )
}
