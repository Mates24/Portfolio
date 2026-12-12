import type { MetadataRoute } from 'next'
import { SITE_DESCRIPTION } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mathias Matejčík',
    short_name: 'Mathias.dev',
    description: SITE_DESCRIPTION,
    start_url: '/',
    display: 'browser',
    background_color: '#03070d',
    theme_color: '#03070d',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  }
}
