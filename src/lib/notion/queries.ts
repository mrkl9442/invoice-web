/**
 * Notion 데이터 조회 함수 (서버 전용)
 *
 * Notion API를 호출하여 견적서 목록 및 단일 견적서를 조회합니다.
 *
 * [v5 SDK 변경사항 대응]
 * @notionhq/client v5에서 notion.databases.query() → notion.dataSources.query()로 변경됨.
 * 파라미터도 database_id → data_source_id로 변경됨.
 *
 * [data_source_id 획득 전략]
 * 환경변수 NOTION_DATABASE_ID는 Notion URL 기반 "database object id"입니다.
 * dataSources.query에 필요한 "data_source_id"는 이와 다른 UUID이므로,
 * databases.retrieve(NOTION_DATABASE_ID)의 data_sources[0].id 필드에서 추출합니다.
 *
 * 근거:
 * - databases.retrieve() 응답의 data_sources 배열에 { id, name } 형태로 data_source_id가 포함됨
 * - notion.search(filter=data_source)는 환경(Node.js 직접 실행 vs Next.js Route Handler)에 따라
 *   반환 타입(data_source vs database)과 id가 달라 신뢰하기 어려움
 */

import 'server-only'
import { isFullPage } from '@notionhq/client'
import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints'
import { notion } from './client'
import { classifyNotionError, InvoiceNotFoundError } from './errors'
import {
  mapNotionPageToInvoice,
  mapNotionPageToInvoiceSummary,
  mapNotionItemToInvoiceItem,
} from './mapper'
import type { Invoice, InvoiceSummary, InvoiceItem } from '@/lib/types/invoice'
import { getNotionConfig } from '@/lib/env'

// ─────────────────────────────────────────────
// Invoices data_source_id 캐시
// ─────────────────────────────────────────────

/**
 * 프로세스 수명 동안 Invoices data_source_id를 캐시합니다.
 * 최초 1회만 databases.retrieve()로 조회하여 저장합니다.
 */
let cachedInvoicesDataSourceId: string | null = null

/**
 * Invoices 데이터 소스의 data_source_id를 반환합니다.
 *
 * 전략: databases.retrieve(NOTION_DATABASE_ID) → data_sources[0].id 추출
 *
 * NOTION_DATABASE_ID는 Notion URL 기반 legacy database object id입니다.
 * databases.retrieve() 응답의 data_sources 배열에서 실제 dataSources.query용 id를 얻습니다.
 *
 * @throws {Error} data_source_id를 찾을 수 없는 경우
 */
async function getInvoicesDataSourceId(): Promise<string> {
  if (cachedInvoicesDataSourceId) return cachedInvoicesDataSourceId

  try {
    const { databaseId } = getNotionConfig()

    // databases.retrieve로 database 메타데이터 조회
    const db = await notion.databases.retrieve({ database_id: databaseId })

    // data_sources 필드에서 data_source_id 추출
    // v5 SDK 응답: data_sources: Array<{ id: string, name: string }>
    const dbWithDataSources = db as unknown as {
      data_sources?: Array<{ id: string; name: string }>
    }
    const dataSourceId = dbWithDataSources.data_sources?.[0]?.id

    if (dataSourceId) {
      cachedInvoicesDataSourceId = dataSourceId
      return dataSourceId
    }

    // data_sources 필드가 없는 경우 — search 폴백
    // (환경에 따라 object='data_source' 또는 object='database'로 반환될 수 있음)
    const searchRes = await notion.search({
      query: 'Invoices',
      filter: { value: 'data_source', property: 'object' },
      page_size: 10,
    })

    for (const result of searchRes.results) {
      const obj = result as {
        object: string
        id: string
        title?: Array<{ plain_text: string }>
      }
      if (
        obj.object === 'data_source' &&
        obj.title?.some(t => t.plain_text.toLowerCase() === 'invoices')
      ) {
        cachedInvoicesDataSourceId = obj.id
        return obj.id
      }
    }

    throw new Error(
      'Notion Invoices 데이터베이스의 data_source_id를 찾을 수 없습니다. ' +
        'NOTION_DATABASE_ID 환경변수와 Integration 공유(Connections) 설정을 확인하세요.'
    )
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('data_source_id를 찾을 수 없습니다')
    ) {
      throw error
    }
    throw classifyNotionError(error)
  }
}

// ─────────────────────────────────────────────
// 커서 기반 전체 페이지네이션 조회
// ─────────────────────────────────────────────

/**
 * Invoices 데이터 소스의 모든 페이지를 커서 기반으로 수집합니다.
 * Notion API는 최대 100개씩 반환하므로 100개 이상인 경우 커서 루프가 필요합니다.
 *
 * @param dataSourceId - Invoices data_source_id
 * @returns 전체 PageObjectResponse 배열
 */
async function fetchAllInvoicePages(
  dataSourceId: string
): Promise<PageObjectResponse[]> {
  const results: PageObjectResponse[] = []
  let cursor: string | undefined = undefined

  do {
    const res = await notion.dataSources.query({
      data_source_id: dataSourceId,
      sorts: [{ property: '발행일', direction: 'descending' }],
      start_cursor: cursor,
      page_size: 100,
    })

    for (const page of res.results) {
      if (isFullPage(page)) {
        results.push(page as PageObjectResponse)
      }
    }

    cursor = res.has_more && res.next_cursor ? res.next_cursor : undefined
  } while (cursor)

  return results
}

// ─────────────────────────────────────────────
// 품목 조회 (relation page ids 기반 병렬 retrieve)
// ─────────────────────────────────────────────

/**
 * 견적서 `항목` relation의 page id 목록에서 품목을 병렬 조회하여 InvoiceItem[]을 반환합니다.
 *
 * @param itemIds - Items DB 페이지 ID 배열 (relation 순서 유지)
 * @returns InvoiceItem 배열
 */
async function fetchInvoiceItems(itemIds: string[]): Promise<InvoiceItem[]> {
  if (itemIds.length === 0) return []

  // 병렬 retrieve (동시성 제한 없음 — 품목 수가 적어 레이트 리밋 위험 낮음)
  const itemPages = await Promise.all(
    itemIds.map(id => notion.pages.retrieve({ page_id: id }))
  )

  return itemPages
    .filter((page): page is PageObjectResponse => isFullPage(page))
    .map((page, index) => mapNotionItemToInvoiceItem(page, index + 1))
}

// ─────────────────────────────────────────────
// 공개 조회 함수
// ─────────────────────────────────────────────

/**
 * Invoices DB 전체 목록을 InvoiceSummary[]로 반환합니다. (F004)
 *
 * 목록 조회에서는 품목(Items) DB를 조회하지 않으므로,
 * 총금액은 Notion `총금액`(number) 속성 값을 직접 사용합니다.
 * 발행일 기준 내림차순으로 정렬됩니다.
 *
 * @returns 견적서 요약 목록 (InvoiceSummary[])
 * @throws {NotionApiError} Notion API 호출 실패 시
 * @throws {Error} Invoices DB를 찾을 수 없는 경우
 */
export async function queryInvoiceSummaries(): Promise<InvoiceSummary[]> {
  try {
    const dataSourceId = await getInvoicesDataSourceId()
    const pages = await fetchAllInvoicePages(dataSourceId)
    return pages.map(mapNotionPageToInvoiceSummary)
  } catch (error) {
    throw classifyNotionError(error)
  }
}

/**
 * 페이지 ID로 단일 견적서를 조회하여 Invoice(품목 포함)를 반환합니다. (F001)
 *
 * 처리 흐름:
 * 1. pages.retrieve(id)로 견적서 페이지 조회
 * 2. `항목` relation에서 품목 page id 목록 추출
 * 3. 품목 페이지를 병렬 retrieve
 * 4. Invoice 도메인 객체로 변환
 *
 * @param pageId - Notion 견적서 페이지 ID (UUID 형식)
 * @returns Invoice 도메인 객체 (품목 결합)
 * @throws {InvoiceNotFoundError} 존재하지 않는 page id인 경우
 * @throws {NotionApiError} API 호출 실패 시
 * @throws {InvalidInvoiceDataError} 응답 파싱 실패 시
 */
export async function getInvoicePage(pageId: string): Promise<Invoice> {
  try {
    // 1. 견적서 페이지 조회
    const page = await notion.pages.retrieve({ page_id: pageId })

    if (!isFullPage(page)) {
      throw new InvoiceNotFoundError(
        pageId,
        `견적서 페이지를 찾을 수 없습니다: ${pageId}`
      )
    }

    // 2. 항목 relation에서 품목 page id 추출
    const props = page.properties as {
      항목?: {
        type: 'relation'
        relation: Array<{ id: string }>
        has_more?: boolean
      }
    }
    const itemRelation = props.항목
    const itemIds: string[] = itemRelation?.relation?.map(r => r.id) ?? []

    // has_more가 true인 경우 경고 (Notion 한 번에 25개까지만 relation 반환)
    if (itemRelation?.has_more) {
      console.warn(
        `[queries] 견적서 "${pageId}"의 항목 relation에 has_more=true입니다. ` +
          `일부 품목이 누락될 수 있습니다. (Notion relation 페이지네이션 미지원)`
      )
    }

    // 3. 품목 병렬 조회
    const items = await fetchInvoiceItems(itemIds)

    // 4. Invoice 도메인 객체로 변환
    return mapNotionPageToInvoice(page as PageObjectResponse, items)
  } catch (error) {
    throw classifyNotionError(error, pageId)
  }
}
