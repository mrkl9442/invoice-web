import { z } from 'zod'

/**
 * 서버 환경변수 스키마 (서버 컴포넌트 및 API 라우트에서만 사용 가능)
 * - NOTION_API_KEY: Notion 통합 API 토큰
 * - NOTION_DATABASE_ID: 견적서 Notion 데이터베이스 ID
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
})

/**
 * 클라이언트 환경변수 스키마 (브라우저에서도 접근 가능)
 * - NEXT_PUBLIC_BASE_URL: 서비스 베이스 URL (공유 링크 생성용)
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_BASE_URL: z.string().url().optional(),
})

export const serverEnv = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  NOTION_API_KEY: process.env.NOTION_API_KEY,
  NOTION_DATABASE_ID: process.env.NOTION_DATABASE_ID,
})

export const clientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
})

export type ServerEnv = z.infer<typeof serverEnvSchema>
export type ClientEnv = z.infer<typeof clientEnvSchema>
