'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Receipt } from 'lucide-react'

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
    </div>
  )
}
