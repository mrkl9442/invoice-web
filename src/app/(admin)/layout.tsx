import type { Metadata } from 'next'

import { AdminHeader } from '@/components/layout/admin-header'
import { AdminSidebar } from '@/components/layout/admin-sidebar'

// 관리자 영역은 검색 엔진 노출 제외
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* 공통 헤더 */}
      <AdminHeader />

      {/* 사이드바 + 콘텐츠 */}
      <div className="flex flex-1">
        {/* 데스크톱: 사이드바 */}
        <aside
          className="bg-card hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:border-r"
          aria-label="관리자 사이드바"
        >
          <AdminSidebar />
        </aside>

        {/* 메인 콘텐츠 */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
