'use client'

import { usePathname } from 'next/navigation'

const pageBackgrounds: Record<string, string> = {
  '/': '/images/backgrounds/colombo-parliament.jpg',
  '/about': '/images/backgrounds/colombo-parliament.jpg',
  '/services': '/images/backgrounds/documents-desk.jpg',
  '/sources': '/images/backgrounds/colombo-parliament.jpg',
  '/assistant': '/images/backgrounds/citizen-paperwork.jpg',
  '/checklist': '/images/backgrounds/documents-desk.jpg',
  '/document-checker': '/images/backgrounds/citizen-paperwork.jpg',
  '/dashboard': '/images/backgrounds/citizen-paperwork.jpg',
  '/auth': '/images/backgrounds/citizen-paperwork.jpg',
  '/staff': '/images/backgrounds/colombo-parliament.jpg',
  '/admin': '/images/backgrounds/documents-desk.jpg',
}

export function PageAtmosphere() {
  const pathname = usePathname() ?? '/'
  const route = Object.keys(pageBackgrounds)
    .sort((a, b) => b.length - a.length)
    .find((key) => key === '/' ? pathname === '/' : pathname === key || pathname.startsWith(`${key}/`)) ?? '/'

  return <div className="page-atmosphere" aria-hidden="true" style={{ backgroundImage: `url("${pageBackgrounds[route]}")` }} />
}
