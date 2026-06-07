/**
 * 클라이언트 정보 섹션 컴포넌트
 *
 * 견적서 수령자(클라이언트)의 이름을 표시합니다.
 * Client 타입은 name 단일 필드만 존재합니다.
 */

import { User } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Client } from '@/lib/types'

interface ClientSectionProps {
  client: Client
}

export function ClientSection({ client }: ClientSectionProps) {
  return (
    <Card className="print-avoid-break">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <User className="text-muted-foreground size-4" aria-hidden="true" />
          클라이언트
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-foreground text-sm font-medium">{client.name}</p>
      </CardContent>
    </Card>
  )
}
