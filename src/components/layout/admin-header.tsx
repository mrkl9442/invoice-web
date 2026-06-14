'use client'

import { useState } from 'react'
import { Menu, LogOut } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { ThemeToggle } from '@/components/theme-toggle'
import { AdminSidebar } from '@/components/layout/admin-sidebar'
import { logoutAction } from '@/lib/auth/actions'

export function AdminHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header
      className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 flex h-14 items-center justify-between border-b px-4 backdrop-blur"
      role="banner"
    >
      {/* 모바일: 햄버거 메뉴 버튼 */}
      <Button
        variant="ghost"
        size="icon"
        className="size-8 lg:hidden"
        aria-label="메뉴 열기"
        aria-expanded={open}
        aria-controls="admin-mobile-nav"
        onClick={() => setOpen(true)}
      >
        <Menu className="size-4" aria-hidden="true" />
      </Button>

      {/* 서비스명 */}
      <span className="text-sm font-semibold sm:text-base">
        견적서 관리 시스템
      </span>

      {/* 오른쪽: 테마 토글 + 로그아웃 */}
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground gap-1.5"
            aria-label="로그아웃"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span>로그아웃</span>
          </Button>
        </form>
      </div>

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
