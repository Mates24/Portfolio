import type { ReactNode } from 'react'
import { EMAIL, SOCIALS } from '@/lib/data'

const YEAR = new Date().getFullYear()

const PAGES = [
  { label: 'About',   href: '#about'   },
  { label: 'Work',    href: '#work'    },
  { label: 'Tools',   href: '#skills'  },
  { label: 'Sailing', href: '#skipper' },
  { label: 'Contact', href: '#contact' },
]

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="type-meta text-fog">{title}</h3>
      <ul className="mt-4 space-y-2 text-[16px] text-mist">{children}</ul>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="overflow-hidden bg-void pt-20 md:pt-28">
      <div className="container-wide">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
          <div className="md:col-span-3">
            <Column title="On this page">
              {PAGES.map((p) => (
                <li key={p.href}><a href={p.href} className="link-line transition-colors hover:text-ink">{p.label}</a></li>
              ))}
            </Column>
          </div>
          <div className="md:col-span-3">
            <Column title="Elsewhere">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-line transition-colors hover:text-ink">{s.label}</a>
                </li>
              ))}
            </Column>
          </div>
          <div className="col-span-2 flex items-start justify-between gap-6 md:col-span-6">
            <Column title="Write to me">
              <li><a href={`mailto:${EMAIL}`} className="link-line text-ink">{EMAIL}</a></li>
              <li>Liptovský Mikuláš, Slovakia</li>
            </Column>
            <a
              href="#hero"
              aria-label="Back to top"
              className="group flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-signal text-void transition-colors duration-300 hover:bg-ink"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 20V5M6 11l6-6 6 6" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Wordmark across the full width, sized so it always fits on one line */}
      <p aria-hidden className="type-wide mt-16 select-none whitespace-nowrap text-center text-[10.6vw] leading-[0.8] text-ink md:mt-24">
        Mathias<span className="text-signal">.</span>dev
      </p>

      <div className="container-wide">
        <div className="type-meta flex flex-col justify-between gap-2 border-t border-[var(--line)] py-6 text-fog sm:flex-row">
          <p>© {YEAR} Mathias Matejčík</p>
          <p>Designed and built by me</p>
        </div>
      </div>
    </footer>
  )
}
