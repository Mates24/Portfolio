export interface Project {
  slug:      string
  title:     string
  /** What it is, in one or two words */
  kind:      string
  /** One plain sentence shown in the work index */
  summary:   string
  href:      string
  image:     string
  /** browser: a website screenshot (16:10), shown whole inside a browser-window frame */
  imageFit?: 'cover' | 'contain' | 'browser'
  imageBg?:  string
}

export const PROJECTS: Project[] = [
  {
    slug:     'krovmat',
    title:    'Krovmat',
    kind:     'Website',
    summary:  'Website for a family roofing company that has worked in Liptovský Mikuláš since 1998.',
    href:     'https://krovmat.eu',
    image:    '/projects/krovmat.jpg',
    imageFit: 'browser',
  },
  {
    slug:     'logbook',
    title:    'LogBook',
    kind:     'iOS app',
    summary:  'A digital yacht logbook for skippers and charter crews, with voyages, crew lists, maps and PDF export. On the App Store.',
    href:     'https://apps.apple.com/us/app/logbook-digital-yacht-log/id6762569859',
    image:    '/projects/logbook.png',
    imageFit: 'cover', // square image with the icon centred on plain beige (LogBook's own app colour): cropping only trims empty space
    imageBg:  '#d6ccb4',
  },
  {
    slug:     'postele-liptov',
    title:    'Postele Liptov',
    kind:     'E-shop and brand',
    summary:  'Logo, website and a custom admin for a maker of solid-wood beds and sofas with showrooms in Liptovský Mikuláš and Košice.',
    href:     'https://posteleliptov.sk',
    image:    '/projects/posteleliptov-2026.jpg',
    imageFit: 'browser',
  },
  {
    slug:     'pv-airport-parking',
    title:    'PV Airport Parking',
    kind:     'Booking system',
    summary:  'Parking reservations at Bratislava airport with seasonal prices, a shuttle driver screen, SMS and invoicing.',
    href:     'https://pvparking.sk',
    image:    '/projects/pvparking.jpg',
    imageFit: 'browser',
  },
  {
    slug:     'pv-autoservis',
    title:    'PV Autoservis',
    kind:     'Booking system',
    summary:  'Website and online booking for a car service in Bratislava, with a workshop calendar and a loyalty programme.',
    href:     'https://pvautoservis.sk',
    image:    '/projects/pvautoservis.jpg',
    imageFit: 'browser',
  },
  {
    slug:     'chata-claudia',
    title:    'Chata Claudia',
    kind:     'Booking system',
    summary:  'Website, reservations and guest forms for a chalet in Demänovská Dolina, redesigned in 2026.',
    href:     'https://chataclaudia.sk',
    image:    '/projects/chataclaudia.jpg',
    imageFit: 'browser',
  },
  {
    slug:     'sadrokartony-dunaj',
    title:    'Sadrokartóny Dunaj',
    kind:     'Website',
    summary:  'Website for a drywall company in Martin that works for households and businesses.',
    href:     'https://sadrokartonydunaj.sk',
    image:    '/projects/sadrokartonydunaj.jpg',
    imageFit: 'browser',
  },
  {
    slug:     'sunclove',
    title:    'Sunclove',
    kind:     'Label design',
    summary:  'Labels and identity for a self-tanning cosmetics brand, in two product variants.',
    href:     'https://www.sunclove.com',
    image:    '/projects/sunclove.jpg',
  },
]

export const SKILL_DOMAINS = [
  {
    title: 'Engineering',
    code:  'ENG',
    skills: [
      ['TypeScript', '#3178c6'], ['JavaScript', '#f7df1e'], ['React', '#61dafb'],
      ['React Native', '#61dafb'], ['Next.js', '#ffffff'], ['Expo', '#5ee7ff'],
      ['Node.js', '#5fa04e'], ['PHP', '#777bb4'], ['PostgreSQL', '#4169e1'],
      ['MySQL', '#4479a1'], ['Drizzle', '#c5f74f'], ['Prisma', '#a3b5ff'],
      ['PocketBase', '#b8dbe4'], ['Framer Motion', '#3b82ff'], ['Three.js', '#ffffff'],
    ],
  },
  {
    title: 'Design',
    code:  'DSN',
    skills: [
      ['Figma', '#f24e1e'], ['Illustrator', '#ff9a00'], ['Photoshop', '#31a8ff'],
      ['Adobe XD', '#ff61f6'], ['Premiere Pro', '#9999ff'], ['Brand identity', '#ff8a4c'],
      ['Packaging', '#ff8a4c'], ['Design systems', '#5ee7ff'], ['Typography', '#5ee7ff'],
    ],
  },
  {
    title: 'Tooling',
    code:  'OPS',
    skills: [
      ['Git', '#f05032'], ['GitHub', '#ffffff'], ['Docker', '#2496ed'],
      ['Vercel', '#ffffff'], ['Railway', '#c8d3d5'], ['Cloudflare', '#f6821f'],
      ['Tailwind', '#06b6d4'], ['Linux', '#fcc624'], ['RevenueCat', '#f25a5a'],
    ],
  },
] as const

export const EMAIL = 'matejcikmathias@gmail.com'

export const SOCIALS = [
  { label: 'GitHub',   href: 'https://github.com/Mates24' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/mathiasmatejcik' },
  { label: 'App Store', href: 'https://apps.apple.com/us/app/logbook-digital-yacht-log/id6762569859' },
]
