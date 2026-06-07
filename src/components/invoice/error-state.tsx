/**
 * 오류 화면 컴포넌트
 *
 * 에러 발생 시 표시되는 중앙 정렬 오류 화면입니다.
 * 제목, 설명, 오류 코드, 홈 링크, 외부 주입 액션 슬롯을 지원합니다.
 * error.tsx에서 재시도 버튼을 action prop으로 주입하는 등 유연하게 사용합니다.
 */

import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ErrorStateProps {
  /** 오류 제목 (필수) */
  title: string
  /** 오류 상세 설명 */
  description?: string
  /** 오류 코드 (예: "404", "NOTION_API_ERROR") */
  code?: string
  /** true면 "/invoices" 홈 이동 버튼 표시 */
  showHomeLink?: boolean
  /** 외부에서 주입하는 추가 액션 (예: error.tsx 재시도 버튼) */
  action?: React.ReactNode
  /** 추가 className */
  className?: string
}

export function ErrorState({
  title,
  description,
  code,
  showHomeLink = false,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex min-h-[400px] flex-col items-center justify-center gap-6 px-4 text-center',
        className
      )}
      role="alert"
      aria-live="assertive"
    >
      {/* 오류 아이콘 */}
      <div className="bg-destructive/10 flex size-16 items-center justify-center rounded-full">
        <AlertTriangle
          className="text-destructive size-8"
          aria-hidden="true"
          strokeWidth={1.5}
        />
      </div>

      {/* 텍스트 영역 */}
      <div className="max-w-sm space-y-2">
        {/* 오류 제목 */}
        <h2 className="text-foreground text-xl font-bold">{title}</h2>

        {/* 오류 설명 */}
        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}

        {/* 오류 코드 (기술적 식별자) */}
        {code && (
          <p className="mt-1">
            <code className="bg-muted text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
              {code}
            </code>
          </p>
        )}
      </div>

      {/* 액션 버튼 영역 */}
      {(showHomeLink || action) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* 외부 주입 액션 슬롯 (예: error.tsx의 재시도 버튼) */}
          {action}

          {/* 홈(목록) 이동 버튼 */}
          {showHomeLink && (
            <Button variant="outline" asChild>
              <Link href="/invoices">목록으로 돌아가기</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
