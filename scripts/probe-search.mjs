/**
 * notion.search() 결과 구조 확인용 임시 스크립트
 */
import { createRequire } from 'module'
import { readFileSync } from 'fs'
const require = createRequire(import.meta.url)
const { Client } = require('@notionhq/client')

const envContent = readFileSync('.env.local', 'utf-8')
const envVars = {}
for (const line of envContent.split('\n')) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) continue
  const eqIdx = trimmed.indexOf('=')
  if (eqIdx === -1) continue
  envVars[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim()
}

const notion = new Client({ auth: envVars.NOTION_API_KEY })

// 필터 있는 검색
console.log('=== filter=data_source 검색 ===')
const res1 = await notion.search({
  query: 'Invoices',
  filter: { value: 'data_source', property: 'object' },
  page_size: 10,
})
console.log('results 수:', res1.results.length)
for (const r of res1.results) {
  console.log('  object:', r.object, 'id:', r.id)
  if (r.object === 'data_source') {
    console.log('  title:', JSON.stringify(r.title))
    console.log('  title[0].plain_text:', r.title?.[0]?.plain_text)
  }
}

// 필터 없는 전체 검색
console.log('\n=== 필터 없는 전체 검색 ===')
const res2 = await notion.search({ query: 'Invoices', page_size: 20 })
console.log('results 수:', res2.results.length)
for (const r of res2.results) {
  console.log('  object:', r.object, 'id:', r.id)
  if (r.object === 'data_source') {
    console.log('  title:', JSON.stringify(r.title))
  }
}
