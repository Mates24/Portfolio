// Absolute address of the site, for link previews, the sitemap and structured data.
// NEXT_PUBLIC_SITE_URL wins when set (e.g. a custom domain); otherwise Vercel's production
// domain for this project, then localhost for local builds.
export const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '')

export const SITE_TITLE = 'Mathias Matejčík — Designer, Developer & Skipper'
export const SITE_DESCRIPTION =
  'Websites, booking systems and mobile apps for iOS and Android, designed and coded by me. Skipper and maker of LogBook, based in Liptovský Mikuláš.'
