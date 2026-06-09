import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { SiteHeader } from '@/components/layout/site-header'
import { clientEnv } from '@/lib/env'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

/** 사이트 베이스 URL (OG 태그 및 공유 링크에 사용) */
const baseUrl = clientEnv.NEXT_PUBLIC_BASE_URL ?? 'https://invoice.example.com'

export const metadata: Metadata = {
  title: '견적서 웹뷰어',
  description:
    'Notion에 입력한 견적서를 클라이언트가 고유 링크로 웹에서 확인하고 PDF로 다운로드할 수 있는 서비스',
  openGraph: {
    siteName: '견적서 웹뷰어',
    type: 'website',
    url: baseUrl,
    title: '견적서 웹뷰어',
    description:
      'Notion에 입력한 견적서를 클라이언트가 고유 링크로 웹에서 확인하고 PDF로 다운로드할 수 있는 서비스',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteHeader />
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
