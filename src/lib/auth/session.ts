import { cookies } from 'next/headers'

const COOKIE_NAME = 'admin_session'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7일

function getSecret(): string {
  const secret = process.env.SESSION_SECRET
  if (!secret) throw new Error('SESSION_SECRET 환경변수가 설정되지 않았습니다.')
  return secret
}

async function hmacSign(secret: string, data: string): Promise<string> {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sigBytes = await crypto.subtle.sign(
    'HMAC',
    keyMaterial,
    encoder.encode(data)
  )
  return Array.from(new Uint8Array(sigBytes))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

async function hmacVerify(
  secret: string,
  data: string,
  sig: string
): Promise<boolean> {
  const expected = await hmacSign(secret, data)
  if (expected.length !== sig.length) return false
  // 상수 시간 비교
  let diff = 0
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i)
  }
  return diff === 0
}

export async function createSession(): Promise<void> {
  const secret = getSecret()
  const ts = Date.now().toString()
  const sig = await hmacSign(secret, `admin:${ts}`)
  const token = `${sig}|${ts}`

  const jar = await cookies()
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
}

export async function verifySession(): Promise<boolean> {
  const jar = await cookies()
  const token = jar.get(COOKIE_NAME)?.value
  if (!token) return false

  const parts = token.split('|')
  if (parts.length !== 2) return false
  const [sig, ts] = parts

  try {
    const secret = getSecret()
    return hmacVerify(secret, `admin:${ts}`, sig)
  } catch {
    return false
  }
}

export async function deleteSession(): Promise<void> {
  const jar = await cookies()
  jar.delete(COOKIE_NAME)
}
