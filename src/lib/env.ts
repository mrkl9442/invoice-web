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
})

export const clientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
})

export type ServerEnv = z.infer<typeof serverEnvSchema>
export type ClientEnv = z.infer<typeof clientEnvSchema>
