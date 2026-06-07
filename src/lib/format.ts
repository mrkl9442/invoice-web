/**
 * 포맷 유틸리티
 *
 * 견적서 화면 전반에서 사용하는 금액(통화)/날짜 포맷 함수를 제공합니다.
 * 모든 포맷은 한국(ko-KR) 로케일을 기준으로 합니다.
 */

// ─────────────────────────────────────────────
// 통화 포맷
// ─────────────────────────────────────────────

/** 원화 통화 포맷터 (소수점 없이 정수 원 단위) */
const currencyFormatter = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
  maximumFractionDigits: 0,
})

/**
 * 금액을 원화(₩) 형식 문자열로 포맷합니다.
 *
 * @param amount - 금액 (원 단위 정수)
 * @returns 통화 포맷 문자열
 *
 * @example
 * formatCurrency(1234567) // "₩1,234,567"
 * formatCurrency(0)       // "₩0"
 * formatCurrency(-5000)   // "-₩5,000"
 */
export function formatCurrency(amount: number): string {
  // 유효하지 않은 숫자는 0원으로 폴백하여 화면 깨짐을 방지합니다.
  if (!Number.isFinite(amount)) {
    return currencyFormatter.format(0)
  }
  return currencyFormatter.format(amount)
}

// ─────────────────────────────────────────────
// 날짜 포맷
// ─────────────────────────────────────────────

/** 한국어 날짜 포맷터 (예: 2026. 6. 7.) */
const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

/**
 * 날짜를 한국어 형식 문자열로 포맷합니다.
 *
 * @param date - Date 객체 또는 날짜 문자열/타임스탬프
 * @returns 날짜 포맷 문자열 (유효하지 않으면 빈 문자열)
 *
 * @example
 * formatDate(new Date('2026-06-07')) // "2026. 6. 7."
 */
export function formatDate(date: Date | string | number): string {
  const value = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(value.getTime())) {
    return ''
  }
  return dateFormatter.format(value)
}

/**
 * 유효기간이 기준일(기본: 현재) 이전인지(만료) 여부를 반환합니다.
 *
 * @param expiresAt - 유효기간
 * @param now - 비교 기준 시각 (기본값: 현재)
 * @returns 만료 여부
 */
export function isExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt.getTime() < now.getTime()
}
