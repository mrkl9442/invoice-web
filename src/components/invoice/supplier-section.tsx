/**
 * 공급자 정보 섹션 컴포넌트
 *
 * 견적서 발행자(공급자)의 상호, 사업자번호, 주소, 담당자 정보를 표시합니다.
 * 라벨-값 형태의 시맨틱 dl/dt/dd 마크업을 사용합니다.
 */

import { Building2 } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Supplier } from '@/lib/types'

interface SupplierSectionProps {
  supplier: Supplier
}

/**
 * 라벨-값 한 쌍을 렌더링하는 헬퍼 컴포넌트
 */
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    /* py-2: 행 간격을 여유있게 하여 가독성 향상 */
    <div className="grid grid-cols-[7rem_1fr] gap-x-3 py-2 text-sm">
      <dt className="text-muted-foreground font-medium">{label}</dt>
      <dd className="text-foreground">{value}</dd>
    </div>
  )
}

export function SupplierSection({ supplier }: SupplierSectionProps) {
  return (
    <Card className="print-avoid-break">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Building2
            className="text-muted-foreground size-4"
            aria-hidden="true"
          />
          공급자 정보
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="divide-y">
          <InfoRow label="상호" value={supplier.name} />
          <InfoRow label="사업자번호" value={supplier.businessNumber} />
          <InfoRow label="주소" value={supplier.address} />
          <InfoRow label="담당자명" value={supplier.contactName} />
          <InfoRow label="이메일" value={supplier.contactEmail} />
        </dl>
      </CardContent>
    </Card>
  )
}
