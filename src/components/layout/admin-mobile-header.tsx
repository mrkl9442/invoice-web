'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FileText, Menu } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { AdminSidebar } from '@/components/layout/admin-sidebar'

export function AdminMobileHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header
      className="bg-background/95 supports-[backdrop-filter]:bg-background/60 flex h-14 items-center justify-between border-b px-4 backdrop-blur lg:hidden"
      role="banner"
    >
      {/* 로고 + 관리자 배지 */}
      <Link
        href="/invoices"
        className="focus-visible:ring-ring flex items-center gap-2 rounded-sm text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
      >
        <FileText className="size-5 shrink-0" aria-hidden="true" />
        <span>견적서 웹뷰어</span>
        <Badge variant="secondary" className="text-xs">
          관리자
        </Badge>
      </Link>

      {/* 메뉴 버튼 */}
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        aria-label="메뉴 열기"
        aria-expanded={open}
        aria-controls="admin-mobile-nav"
        onClick={() => setOpen(true)}
      >
        <Menu className="size-4" aria-hidden="true" />
      </Button>

      {/* 모바일 드로어 */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent id="admin-mobile-nav" side="left" className="w-60 p-0">
          <SheetTitle className="sr-only">관리자 내비게이션</SheetTitle>
          <AdminSidebar onNavClick={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  )
}
