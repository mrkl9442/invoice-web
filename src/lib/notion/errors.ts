/**
 * Notion 데이터 레이어 오류 분류 모듈
 *
 * @notionhq/client가 던지는 오류를 도메인 오류 타입으로 분류합니다.
 * UI 레이어에서는 이 도메인 오류 타입만 의존하면 됩니다.
 */

import {
  isNotionClientError,
  APIResponseError,
  APIErrorCode,
} from '@notionhq/client'

// ─────────────────────────────────────────────
// 도메인 오류 타입
// ─────────────────────────────────────────────

/**
 * 견적서를 찾을 수 없을 때 발생하는 오류
 * - 존재하지 않는 page_id로 retrieve 시
 * - Notion API 404(object_not_found) 응답 시
 */
export class InvoiceNotFoundError extends Error {
  readonly code = 'INVOICE_NOT_FOUND' as const
  constructor(
    public readonly invoiceId: string,
    message?: string
  ) {
    super(message ?? `견적서를 찾을 수 없습니다: ${invoiceId}`)
    this.name = 'InvoiceNotFoundError'
  }
}

/**
 * Notion API 호출 자체가 실패할 때 발생하는 오류
 * - 인증 오류(401), 권한 오류(403), 레이트 리밋(429), 서버 오류(5xx) 등
 */
export class NotionApiError extends Error {
  readonly code = 'NOTION_API_ERROR' as const
  constructor(
    public readonly statusCode: number,
    public readonly apiErrorCode: string,
    message?: string
  ) {
    super(message ?? `Notion API 오류 [${statusCode}/${apiErrorCode}]`)
    this.name = 'NotionApiError'
  }
}

/**
 * Notion 응답 데이터가 유효하지 않을 때 발생하는 오류
 * - 필수 속성 누락, 예상치 못한 타입, 파싱 실패 등
 */
export class InvalidInvoiceDataError extends Error {
  readonly code = 'INVALID_INVOICE_DATA' as const
  constructor(
    public readonly field: string,
    message?: string
  ) {
    super(message ?? `견적서 데이터 파싱 오류: ${field}`)
    this.name = 'InvalidInvoiceDataError'
  }
}

// ─────────────────────────────────────────────
// 오류 분류 헬퍼
// ─────────────────────────────────────────────

/**
 * @notionhq/client가 던진 오류를 도메인 오류 타입으로 변환합니다.
 *
 * @param error - catch 블록에서 잡은 오류 (unknown 타입)
 * @param invoiceId - 조회 중인 견적서 ID (optional, InvoiceNotFoundError 생성 시 사용)
 * @returns 변환된 도메인 오류 타입
 */
export function classifyNotionError(
  error: unknown,
  invoiceId?: string
): InvoiceNotFoundError | NotionApiError | Error {
  // @notionhq/client 오류인지 확인
  if (!isNotionClientError(error)) {
    // 알 수 없는 오류는 그대로 반환
    if (error instanceof Error) return error
    return new Error(`알 수 없는 오류: ${String(error)}`)
  }

  // APIResponseError 분류
  if (APIResponseError.isAPIResponseError(error)) {
    const { code, status } = error

    // 404 object_not_found → InvoiceNotFoundError
    if (code === APIErrorCode.ObjectNotFound) {
      return new InvoiceNotFoundError(
        invoiceId ?? 'unknown',
        `견적서를 찾을 수 없습니다 (ID: ${invoiceId ?? 'unknown'})`
      )
    }

    // 인증/권한 오류
    if (
      code === APIErrorCode.Unauthorized ||
      code === APIErrorCode.RestrictedResource
    ) {
      return new NotionApiError(
        status,
        code,
        `Notion Integration 인증 오류. API 키와 데이터베이스 공유 설정을 확인하세요.`
      )
    }

    // 레이트 리밋
    if (code === APIErrorCode.RateLimited) {
      return new NotionApiError(
        status,
        code,
        `Notion API 요청 한도 초과. 잠시 후 다시 시도하세요.`
      )
    }

    // 유효성 검사 오류
    if (code === APIErrorCode.ValidationError) {
      return new NotionApiError(
        status,
        code,
        `잘못된 요청 파라미터: ${error.message}`
      )
    }

    // 서버 오류 (5xx)
    if (status >= 500) {
      return new NotionApiError(
        status,
        code,
        `Notion 서버 오류. 잠시 후 다시 시도하세요.`
      )
    }

    // 기타 API 오류
    return new NotionApiError(status, code, error.message)
  }

  // 타임아웃 등 클라이언트 오류
  return new NotionApiError(
    0,
    error.code,
    `Notion 클라이언트 오류: ${error.message}`
  )
}

/**
 * 오류가 InvoiceNotFoundError인지 확인하는 타입 가드
 */
export function isInvoiceNotFoundError(
  error: unknown
): error is InvoiceNotFoundError {
  return error instanceof InvoiceNotFoundError
}

/**
 * 오류가 NotionApiError인지 확인하는 타입 가드
 */
export function isNotionApiError(error: unknown): error is NotionApiError {
  return error instanceof NotionApiError
}

/**
 * 오류가 InvalidInvoiceDataError인지 확인하는 타입 가드
 */
export function isInvalidInvoiceDataError(
  error: unknown
): error is InvalidInvoiceDataError {
  return error instanceof InvalidInvoiceDataError
}
