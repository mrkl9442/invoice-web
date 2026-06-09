/**
 * 전 페이지 공통 헤더 컴포넌트
 *
 * 좌측에 서비스 로고/이름, 우측에 테마 토글 버튼을 배치합니다.
 * 스크롤 시에도 상단에 고정(sticky)되며, 인쇄 시에는 숨겨집니다(no-print).
 */

import Link from 'next/link'
import { FileText } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { ThemeToggle } from '@/components/theme-toggle'

export function SiteHeader() {
  return (
    <header
      className="no-print bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 border-b backdrop-blur print:hidden"
      role="banner"
    >
      <Container size="md">
        <div className="flex h-14 items-center justify-between">
          {/* 로고 및 서비스명 */}
          <nav aria-label="주 내비게이션">
            <Link
              href="/invoices"
              className="text-foreground hover:text-muted-foreground focus-visible:ring-ring flex items-center gap-2 rounded-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <FileText className="size-5 shrink-0" aria-hidden="true" />
              <span className="text-sm sm:text-base">견적서 웹뷰어</span>
            </Link>
          </nav>

          {/* 우측 액션 영역 */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </Container>
    </header>
  )
}
