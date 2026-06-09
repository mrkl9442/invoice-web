'use client'

/**
 * 공유 링크 복사 버튼 (상세/목록 공통)
 *
 * 견적서의 고유 공유 URL(`getInvoiceShareUrl`)을 클립보드에 복사하고 토스트로 안내합니다.
 * - 표준 Clipboard API(`navigator.clipboard`)를 우선 사용하고, 미지원/권한 거부 시
 *   임시 textarea + `execCommand('copy')` 폴백으로 처리합니다.
 * - 목록 행처럼 상위에 클릭(라우팅) 핸들러가 있는 경우를 위해 이벤트 전파를 차단합니다.
 */

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { getInvoiceShareUrl } from '@/lib/url'
import { cn } from '@/lib/utils'

/**
 * 텍스트를 클립보드에 복사합니다.
 * 표준 API → execCommand 폴백 순으로 시도하며, 성공 여부를 boolean으로 반환합니다.
 */
async function writeToClipboard(text: string): Promise<boolean> {
  // 1) 표준 Clipboard API (보안 컨텍스트 필요: https 또는 localhost)
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // 권한 거부 등 → 폴백 시도
    }
  }

  // 2) 폴백: 임시 textarea + execCommand('copy')
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(textarea)
      return ok
    } catch {
      return false
    }
  }

  return false
}

interface CopyLinkButtonProps {
  /** 견적서 고유 ID (공유 URL 생성에 사용) */
  invoiceId: string
  /** Button variant (기본: outline) */
  variant?: React.ComponentProps<typeof Button>['variant']
  /** Button size (iconOnly가 아닐 때 적용, 기본: sm) */
  size?: React.ComponentProps<typeof Button>['size']
  /** 아이콘만 표시 (목록 행 액션용) */
  iconOnly?: boolean
  /** 버튼 라벨 (기본: "링크 복사") */
  label?: string
  /**
   * 스크린리더용 aria-label 오버라이드
   * - iconOnly 모드에서는 시각적 텍스트가 없으므로 필수적으로 활용
   * - 미설정 시 iconOnly: "견적서 링크 복사", 일반: label 값 사용
   */
  ariaLabel?: string
  className?: string
}

export function CopyLinkButton({
  invoiceId,
  variant = 'outline',
  size = 'sm',
  iconOnly = false,
  label = '링크 복사',
  ariaLabel,
  className,
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy(e: React.MouseEvent) {
    // 목록 행 등 상위 클릭(라우팅) 이벤트 전파 방지
    e.stopPropagation()

    const url = getInvoiceShareUrl(invoiceId)
    const success = await writeToClipboard(url)

    if (success) {
      setCopied(true)
      toast.success('링크가 복사되었습니다', { description: url })
      window.setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('링크 복사에 실패했습니다', {
        description: '브라우저 주소창에서 URL을 직접 복사해 주세요.',
      })
    }
  }

  const Icon = copied ? Check : Copy

  if (iconOnly) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn('size-8', className)}
        aria-label={ariaLabel ?? '견적서 링크 복사'}
        onClick={handleCopy}
      >
        <Icon className="size-4" aria-hidden="true" />
      </Button>
    )
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      aria-label={ariaLabel ?? label}
      onClick={handleCopy}
    >
      <Icon className="size-4" aria-hidden="true" />
      {copied ? '복사됨' : label}
    </Button>
  )
}
