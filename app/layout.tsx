import type { Metadata, Viewport } from 'next'
import { CivicLanguageProvider } from '@/components/providers/civic-language-provider'
import { CivicThemeProvider } from '@/components/providers/civic-theme-provider'
import { PageAtmosphere } from '@/components/layout/page-atmosphere'
import './globals.css'

export const metadata: Metadata = {
  title: 'CivicLens — Your guide to public services',
  description: 'Understand public services, prepare your next steps, and organize documents with clear CivicLens guidance.',
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f2e9' },
    { media: '(prefers-color-scheme: dark)', color: '#101a16' },
  ],
}

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('civiclens.theme');
    var theme = saved === 'dark' || saved === 'light'
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <PageAtmosphere />
        <CivicThemeProvider>
          <CivicLanguageProvider>{children}</CivicLanguageProvider>
        </CivicThemeProvider>
      </body>
    </html>
  )
}
