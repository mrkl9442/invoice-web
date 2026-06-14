import { NextRequest, NextResponse } from 'next/server'

const COOKIE_NAME = 'admin_session'

async function verifySessionToken(token: string): Promise<boolean> {
  const secret = process.env.SESSION_SECRET
  if (!secret) return false

  const parts = token.split('|')
  if (parts.length !== 2) return false
  const [sig, ts] = parts

  try {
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
      encoder.encode(`admin:${ts}`)
    )
    const expected = Array.from(new Uint8Array(sigBytes))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
    return expected === sig
  } catch {
    return false
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(COOKIE_NAME)?.value
  const isAuthenticated = token ? await verifySessionToken(token) : false

  if (pathname.startsWith('/invoices')) {
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  if (pathname === '/login') {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL('/invoices', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/invoices', '/invoices/:path*', '/login'],
}
