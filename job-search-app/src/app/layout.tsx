import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Jobbsøk Norge - Finn jobber i Hamar og omegn',
  description: 'Søk etter jobber i Norge med fokus på Hamar-området. Filtrer på fagområde og kompetanse.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="no">
      <body>{children}</body>
    </html>
  )
}
