'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, LogOut, Receipt } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { logoutAction } from '@/lib/auth/actions'
import { cn } from '@/lib/utils'

const navItems = [{ href: '/invoices', label: '견적서 목록', icon: Receipt }]

interface AdminSidebarProps {
  className?: string
  onNavClick?: () => void
}

export function AdminSidebar({ className, onNavClick }: AdminSidebarProps) {
  const pathname = usePathname()

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* 로고 + 관리자 배지 */}
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <Link
          href="/invoices"
          className="focus-visible:ring-ring flex items-center gap-2 rounded-sm text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
          onClick={onNavClick}
        >
          <FileText className="size-5 shrink-0" aria-hidden="true" />
          <span>견적서 웹뷰어</span>
        </Link>
        <Badge variant="secondary" className="ml-auto text-xs">
          관리자
        </Badge>
      </div>

      {/* 내비게이션 */}
      <nav className="flex-1 space-y-1 p-3" aria-label="관리자 내비게이션">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavClick}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'focus-visible:ring-ring flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
                isActive
                  ? 'bg-accent text-accent-foreground font-medium'
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* 하단: 테마 토글 + 로그아웃 */}
      <div className="flex items-center justify-between border-t p-3">
        <ThemeToggle />
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground size-8"
            aria-label="로그아웃"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </Button>
        </form>
      </div>
    </div>
  )
}
