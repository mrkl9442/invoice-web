'use client'

import { useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { ErrorState } from '@/components/invoice/error-state'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

/**
 * 전역 에러 페이지
 * F010: Notion API 오류 등 서버 오류 발생 시 표시
 */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // 에러 로깅 (추후 모니터링 서비스 연동 예정)
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center">
      <ErrorState
        title="오류가 발생했습니다"
        description="견적서를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요."
        code={error.digest}
        showHomeLink
        action={<Button onClick={reset}>다시 시도</Button>}
      />
    </main>
  )
}
