/**
 * databases.retrieve 결과의 data_sources 필드 확인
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

const DATABASE_OBJECT_ID = '378dcac0-f140-8023-b69e-cb15c58ab525'

const db = await notion.databases.retrieve({ database_id: DATABASE_OBJECT_ID })
console.log('data_sources 필드:', JSON.stringify(db.data_sources, null, 2))

// data_sources에서 data_source_id 추출
const dataSources = db.data_sources
if (Array.isArray(dataSources)) {
  console.log('\ndata_sources 배열 첫 번째:', dataSources[0])
} else if (dataSources && typeof dataSources === 'object') {
  console.log('\ndata_sources 키:', Object.keys(dataSources))
}
