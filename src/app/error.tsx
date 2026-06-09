'use client'

import { useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { Container } from '@/components/layout/container'
import { ErrorState } from '@/components/invoice/error-state'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

function getErrorMessage(error: Error): { title: string; description: string } {
  const msg = error.message ?? ''

  if (msg.includes('인증') || msg.includes('Unauthorized')) {
    return {
      title: 'Notion 연결 오류',
      description:
        'Notion Integration 인증에 실패했습니다. 관리자에게 문의해 주세요.',
    }
  }
  if (msg.includes('레이트') || msg.includes('RateLimited')) {
    return {
      title: '요청 한도 초과',
      description: '잠시 후 다시 시도해 주세요.',
    }
  }
  if (msg.includes('서버') || msg.includes('5')) {
    return {
      title: 'Notion 서버 오류',
      description:
        'Notion 서버에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    }
  }

  return {
    title: '오류가 발생했습니다',
    description:
      '견적서를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
  }
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const { title, description } = getErrorMessage(error)

  return (
    <main className="flex min-h-[70vh] items-center justify-center">
      <Container size="md">
        <ErrorState
          title={title}
          description={description}
          code={error.digest}
          showHomeLink
          action={<Button onClick={reset}>다시 시도</Button>}
        />
      </Container>
    </main>
  )
}
