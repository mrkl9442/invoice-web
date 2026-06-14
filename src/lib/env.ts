import { z } from 'zod'

/**
 * 서버 환경변수 스키마 (서버 컴포넌트 및 API 라우트에서만 사용 가능)
 *
 * 필요 환경변수:
 * - NOTION_API_KEY: Notion 통합(Integration) API 토큰
 *   Notion 개발자 콘솔(https://www.notion.so/my-integrations)에서 발급
 *   형식: "secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
 * - NOTION_DATABASE_ID: 견적서(Invoices) Notion 데이터베이스 ID
 *   Notion 데이터베이스 URL에서 추출 (32자리 hex 문자열)
 *   예: https://notion.so/myworkspace/{DATABASE_ID}?v=...
 *
 * 공급자(Supplier) 정보는 Notion DB에 없으므로 환경변수에서 주입합니다.
 * - SUPPLIER_NAME: 상호 (사업자명 또는 개인 이름)
 * - SUPPLIER_BUSINESS_NUMBER: 사업자등록번호
 * - SUPPLIER_ADDRESS: 사업장 주소
 * - SUPPLIER_CONTACT_NAME: 담당자명
 * - SUPPLIER_CONTACT_EMAIL: 담당자 이메일
 *
 * 참고(Task 006):
 * - 품목(Items)은 별도 DB이며 `항목` relation의 page id로 직접 retrieve하면
 *   별도 DB ID가 필요 없습니다. Items DB를 직접 쿼리하는 전략을 택할 경우에만
 *   NOTION_ITEMS_DATABASE_ID 추가를 검토하세요.
 *
 * 주의:
 * - 현재 optional로 설정되어 Phase 1(UI 골격) 개발 중 빌드 오류 방지
 * - Task 006(Notion API 연동) 구현 전 실제 값을 .env.local에 설정해야 합니다
 */
const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  NOTION_API_KEY: z.string().min(1, 'Notion API 키가 필요합니다').optional(),
  NOTION_DATABASE_ID: z
    .string()
    .min(1, 'Notion 데이터베이스 ID가 필요합니다')
    .optional(),
  SUPPLIER_NAME: z.string().optional(),
  SUPPLIER_BUSINESS_NUMBER: z.string().optional(),
  SUPPLIER_ADDRESS: z.string().optional(),
  SUPPLIER_CONTACT_NAME: z.string().optional(),
  SUPPLIER_CONTACT_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().min(1, '관리자 비밀번호가 필요합니다').optional(),
  SESSION_SECRET: z
    .string()
    .min(16, '세션 시크릿은 16자 이상이어야 합니다')
    .optional(),
})

/**
 * 클라이언트 환경변수 스키마 (브라우저에서도 접근 가능)
 *
 * 필요 환경변수:
 * - NEXT_PUBLIC_BASE_URL: 서비스 베이스 URL (공유 링크 생성용)
 *   형식: "https://your-domain.com" (trailing slash 없이)
 *   예: "https://invoice.example.com"
 *   미설정 시 브라우저 환경에서 window.location.origin으로 폴백 (`@/lib/url.ts` 참조)
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_BASE_URL: z.string().url().optional(),
})

export const serverEnv = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  NOTION_API_KEY: process.env.NOTION_API_KEY,
  NOTION_DATABASE_ID: process.env.NOTION_DATABASE_ID,
  SUPPLIER_NAME: process.env.SUPPLIER_NAME,
  SUPPLIER_BUSINESS_NUMBER: process.env.SUPPLIER_BUSINESS_NUMBER,
  SUPPLIER_ADDRESS: process.env.SUPPLIER_ADDRESS,
  SUPPLIER_CONTACT_NAME: process.env.SUPPLIER_CONTACT_NAME,
  SUPPLIER_CONTACT_EMAIL: process.env.SUPPLIER_CONTACT_EMAIL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  SESSION_SECRET: process.env.SESSION_SECRET,
})

export const clientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
})

export type ServerEnv = z.infer<typeof serverEnvSchema>
export type ClientEnv = z.infer<typeof clientEnvSchema>

// ─────────────────────────────────────────────
// 런타임 환경변수 접근자 (Task 006: Notion API 연동)
// ─────────────────────────────────────────────

/**
 * Notion 설정 값 타입
 * 런타임에 반드시 존재해야 하는 Notion 환경변수를 담습니다.
 */
export interface NotionConfig {
  /** Notion Integration API 키 */
  apiKey: string
  /**
   * Invoices 데이터베이스 ID (Notion URL 기반 레거시 형식)
   *
   * 주의: v5 SDK에서 databases.query는 dataSources.query로 변경됨.
   * 이 ID는 notion.search() 기반 DB 탐색의 폴백 참조용으로 활용됩니다.
   * 실제 dataSources.query에는 notion.search()로 찾은 data_source_id를 사용합니다.
   */
  databaseId: string
}

/**
 * Notion 설정 접근자 (런타임 전용)
 *
 * 환경변수 스키마는 빌드 보호를 위해 optional로 유지하지만,
 * 실제 API 호출 시점에 이 함수를 통해 누락된 값을 즉시 감지합니다.
 *
 * @throws {Error} NOTION_API_KEY 또는 NOTION_DATABASE_ID가 설정되지 않은 경우
 *
 * @example
 * const { apiKey, databaseId } = getNotionConfig()
 */
export function getNotionConfig(): NotionConfig {
  const apiKey = serverEnv.NOTION_API_KEY
  const databaseId = serverEnv.NOTION_DATABASE_ID

  if (!apiKey) {
    throw new Error(
      'NOTION_API_KEY 환경변수가 설정되지 않았습니다. ' +
        '.env.local에 Notion Integration 토큰을 추가하세요.'
    )
  }

  if (!databaseId) {
    throw new Error(
      'NOTION_DATABASE_ID 환경변수가 설정되지 않았습니다. ' +
        '.env.local에 Invoices 데이터베이스 ID를 추가하세요.'
    )
  }

  return { apiKey, databaseId }
}
