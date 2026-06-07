/**
 * 공유 링크 URL 생성 유틸리티
 *
 * 견적서의 고유 공유 링크를 생성합니다.
 * 실제 클립보드 복사 동작은 Task 009에서 구현합니다.
 *
 * URL 형식: {baseUrl}/invoice/{invoiceId}
 * 예시: https://example.com/invoice/abc123-def456
 */

import { clientEnv } from '@/lib/env'

// ─────────────────────────────────────────────
// 타입 정의
// ─────────────────────────────────────────────

/**
 * 공유 링크 생성 옵션
 */
export interface GetInvoiceShareUrlOptions {
  /**
   * 베이스 URL (선택적)
   * 제공되지 않으면 환경변수(NEXT_PUBLIC_BASE_URL) 또는
   * 브라우저 환경에서 window.location.origin을 사용합니다.
   */
  baseUrl?: string
}

/**
 * 공유 링크 생성 결과
 */
export interface InvoiceShareUrl {
  /** 완성된 공유 링크 URL */
  url: string
  /** 사용된 베이스 URL */
  baseUrl: string
  /** Notion 페이지 ID (견적서 고유 식별자) */
  invoiceId: string
}

// ─────────────────────────────────────────────
// 유틸 함수
// ─────────────────────────────────────────────

/**
 * 베이스 URL을 결정합니다.
 *
 * 우선순위:
 * 1. 명시적으로 전달된 baseUrl 옵션
 * 2. 환경변수 NEXT_PUBLIC_BASE_URL
 * 3. 브라우저 환경의 window.location.origin
 * 4. 폴백: 빈 문자열 (상대 경로 생성)
 *
 * @param baseUrl - 명시적 베이스 URL (선택적)
 * @returns 결정된 베이스 URL (trailing slash 제거)
 */
function resolveBaseUrl(baseUrl?: string): string {
  if (baseUrl) {
    return baseUrl.replace(/\/$/, '')
  }

  if (clientEnv.NEXT_PUBLIC_BASE_URL) {
    return clientEnv.NEXT_PUBLIC_BASE_URL.replace(/\/$/, '')
  }

  // 브라우저 환경에서는 window.location.origin 사용
  if (typeof window !== 'undefined') {
    return window.location.origin
  }

  // 서버 환경 + 환경변수 미설정 시 빈 문자열 (상대 경로)
  return ''
}

/**
 * 견적서 고유 공유 링크 URL을 생성합니다.
 *
 * @param invoiceId - Notion 페이지 ID (견적서 고유 식별자)
 * @param options - URL 생성 옵션 (선택적)
 * @returns 완성된 공유 링크 URL 문자열
 *
 * @example
 * // 환경변수 기반 생성
 * const url = getInvoiceShareUrl('abc123-def456')
 * // → "https://example.com/invoice/abc123-def456"
 *
 * @example
 * // 명시적 베이스 URL 지정
 * const url = getInvoiceShareUrl('abc123-def456', { baseUrl: 'https://mysite.com' })
 * // → "https://mysite.com/invoice/abc123-def456"
 */
export function getInvoiceShareUrl(
  invoiceId: string,
  options?: GetInvoiceShareUrlOptions
): string {
  const resolvedBaseUrl = resolveBaseUrl(options?.baseUrl)
  return `${resolvedBaseUrl}/invoice/${invoiceId}`
}

/**
 * 견적서 고유 공유 링크 URL을 생성하고 상세 정보를 반환합니다.
 * 디버깅 또는 URL 구성 요소가 별도로 필요한 경우 사용합니다.
 *
 * @param invoiceId - Notion 페이지 ID (견적서 고유 식별자)
 * @param options - URL 생성 옵션 (선택적)
 * @returns 공유 링크 생성 결과 객체
 */
export function getInvoiceShareUrlDetail(
  invoiceId: string,
  options?: GetInvoiceShareUrlOptions
): InvoiceShareUrl {
  const resolvedBaseUrl = resolveBaseUrl(options?.baseUrl)
  return {
    url: `${resolvedBaseUrl}/invoice/${invoiceId}`,
    baseUrl: resolvedBaseUrl,
    invoiceId,
  }
}
