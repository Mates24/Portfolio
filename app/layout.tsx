import type { Metadata, Viewport } from 'next'
import { Archivo, Bricolage_Grotesque } from 'next/font/google'
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import './globals.css'
import SmoothScroll from '@/components/fx/SmoothScroll'

const display = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  variable: '--nf-display',
  display: 'swap',
})

// Wide, heavy grotesk for headlines (variable width axis, used expanded)
const wide = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  variable: '--nf-wide',
  display: 'swap',
})

// Absolute URLs for link previews. NEXT_PUBLIC_SITE_URL wins when set (e.g. a custom domain);
// otherwise Vercel's production domain for this project, then localhost for local builds.
const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Mathias Matejčík — Engineer, Designer & Skipper',
    template: '%s | Mathias Matejčík',
  },
  description:
    'Software engineer and designer building websites, mobile apps for iOS and Android, and brands, from first sketch to launch. Licensed skipper and maker of LogBook. Based in Liptovský Mikuláš, Slovakia.',
  keywords: [
    'software engineer',
    'UI designer',
    'UX designer',
    'full-stack developer',
    'Next.js',
    'React',
    'freelance developer',
    'Slovakia',
    'web design',
    'frontend engineer',
    'webstránky na mieru',
    'digitálny dizajn',
    'web dizajn',
    'webstránky',
    'Tvorba webových stránok',
    'Dizajn webových stránok',
    'Vývoj webových aplikácií',
    'Tvorba loga',
    'Grafický dizajn',
    'Tvorba vizuálnej identity',
    'Liptovský Mikuláš',
    'Slovensko',
    'e-shop na mieru',
    'React Native',
    'iOS app developer',
    'Android app developer',
    'mobile app developer',
    'LogBook yacht log',
    'Postele Liptov',
    'skipper',
  ],
  authors: [{ name: 'Mathias Matejčík', url: BASE_URL }],
  creator: 'Mathias Matejčík',

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'Mathias Matejčík',
    title: 'Mathias Matejčík — Engineer, Designer & Skipper',
    description:
      'Software engineer and designer building websites, mobile apps for iOS and Android, and brands, from first sketch to launch. Licensed skipper and maker of LogBook. Based in Liptovský Mikuláš, Slovakia.',
    images: [
      {
        url: '/og-image-2026.png',
        width: 1200,
        height: 630,
        alt: 'Mathias Matejčík — Engineer, Designer & Skipper',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Mathias Matejčík — Engineer, Designer & Skipper',
    description:
      'Websites, mobile apps and brands, from first sketch to launch. Licensed skipper and maker of LogBook.',
    images: ['/og-image-2026.png'],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  alternates: {
    canonical: BASE_URL,
  },
}

export const viewport: Viewport = {
  themeColor: '#03070d',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${display.variable} ${wide.variable}`}>
      <body className="antialiased">
        <SmoothScroll />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}