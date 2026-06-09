/**
 * Notion API 클라이언트 초기화 모듈 (서버 전용)
 *
 * 이 모듈은 반드시 서버 측에서만 실행되어야 합니다.
 * `import 'server-only'` 가드로 클라이언트 번들에 포함되는 것을 방지합니다.
 *
 * 주의: 브라우저에서 Notion API를 직접 호출하면 API 키가 노출됩니다.
 * 모든 Notion 호출은 Server Component, Server Action, Route Handler에서만 수행하세요.
 */

import 'server-only'
import { Client } from '@notionhq/client'
import { getNotionConfig } from '@/lib/env'

/**
 * Notion 클라이언트 지연 초기화 싱글턴
 *
 * 모듈 최상위에서 즉시 초기화하지 않고, 첫 번째 실제 API 호출 시점에 생성합니다.
 * 이 방식은 Turbopack SSR 번들링 시 모듈 팩토리 오류를 방지합니다.
 */
let _notionClient: Client | null = null

/**
 * Notion 클라이언트 인스턴스를 반환합니다.
 *
 * 첫 호출 시 `getNotionConfig()`로 환경변수를 검증하고 클라이언트를 생성합니다.
 * 이후 호출에서는 캐시된 인스턴스를 재사용합니다.
 *
 * @throws {Error} NOTION_API_KEY가 설정되지 않은 경우
 */
function getNotionClient(): Client {
  if (_notionClient) return _notionClient

  const { apiKey } = getNotionConfig()
  // notionVersion은 명시하지 않고 SDK(@notionhq/client v5) 기본값을 사용합니다.
  // v5는 data sources API(2025-09-03~)에 맞는 버전을 기본 적용하며,
  // 구버전(2022-06-28)을 강제하면 databases.retrieve 응답에 data_sources 필드가
  // 포함되지 않아 dataSources.query에 필요한 data_source_id를 얻을 수 없습니다.
  _notionClient = new Client({
    auth: apiKey,
  })
  return _notionClient
}

/**
 * Notion API 클라이언트 프록시
 *
 * `getNotionClient()`를 직접 호출하는 대신 `notion.xxx.yyy()` 형태로
 * 기존 코드와 동일한 인터페이스를 제공합니다.
 *
 * Proxy를 사용하여 실제 Client 메서드 접근 시 지연 초기화를 수행합니다.
 */
export const notion = new Proxy({} as Client, {
  get(_target, prop: string | symbol) {
    const client = getNotionClient()
    const value = (client as unknown as Record<string | symbol, unknown>)[prop]
    if (typeof value === 'function') {
      return value.bind(client)
    }
    return value
  },
})
