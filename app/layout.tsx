import type { Metadata, Viewport } from 'next'
import { Archivo, Bricolage_Grotesque } from 'next/font/google'
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import './globals.css'
import SmoothScroll from '@/components/fx/SmoothScroll'
import { EMAIL, SOCIALS } from '@/lib/data'
import { BASE_URL, SITE_DESCRIPTION, SITE_TITLE } from '@/lib/site'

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

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Mathias Matejčík',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'web designer',
    'web developer',
    'mobile app developer',
    'iOS and Android apps',
    'booking system',
    'Next.js',
    'React',
    'React Native',
    'Liptovský Mikuláš',
    'Slovakia',
    'tvorba webových stránok',
    'webstránky na mieru',
    'e-shop na mieru',
    'rezervačný systém',
    'mobilné aplikácie',
    'web dizajn',
    'tvorba loga',
    'LogBook',
  ],
  authors: [{ name: 'Mathias Matejčík', url: BASE_URL }],
  creator: 'Mathias Matejčík',

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'Mathias Matejčík',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/og-image-2026.png',
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
    canonical: '/',
  },
  formatDetection: { telephone: false },
  category: 'technology',
}

export const viewport: Viewport = {
  themeColor: '#03070d',
}

/* Structured data so search engines know who the site is about. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${BASE_URL}/#person`,
      name: 'Mathias Matejčík',
      url: BASE_URL,
      email: `mailto:${EMAIL}`,
      jobTitle: 'Designer and developer',
      address: { '@type': 'PostalAddress', addressLocality: 'Liptovský Mikuláš', addressCountry: 'SK' },
      sameAs: SOCIALS.filter((s) => s.label !== 'App Store').map((s) => s.href),
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: 'Mathias Matejčík',
      inLanguage: 'en',
      publisher: { '@id': `${BASE_URL}/#person` },
    },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${display.variable} ${wide.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        {/* The loading screen plays once per visit: mark repeat page loads before anything paints. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(sessionStorage.getItem('intro-seen'))document.documentElement.classList.add('intro-seen')}catch(e){}",
          }}
        />
        <script
          type="application/ld+json"
          // Static data from this file; `<` is escaped so the JSON can never close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <SmoothScroll />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}