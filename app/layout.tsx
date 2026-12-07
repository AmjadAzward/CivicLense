import type { Metadata, Viewport } from 'next'
import { CivicLanguageProvider } from '@/components/providers/civic-language-provider'
import { PageAtmosphere } from '@/components/layout/page-atmosphere'
import './globals.css'

export const metadata: Metadata = {
  title: 'CivicLens — Your guide to public services',
  description: 'Understand public services, prepare your next steps, and organize documents with clear CivicLens guidance.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f2e9' },
    { media: '(prefers-color-scheme: dark)', color: '#f5f2e9' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <PageAtmosphere />
        <CivicLanguageProvider>{children}</CivicLanguageProvider>
      </body>
    </html>
  )
}
