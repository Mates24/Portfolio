import { SOCIALS } from '@/lib/data'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-void">
      <div className="container-wide flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <p className="type-wide text-[15px] leading-none text-ink">
          Mathias<span className="text-signal">.</span>dev
        </p>
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-mist">
          {SOCIALS.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="link-line transition-colors hover:text-ink">
              {s.label}
            </a>
          ))}
          <a href="#hero" className="link-line text-ink">Back to top ↑</a>
        </nav>
      </div>
      <div className="container-wide">
        <div className="flex flex-col justify-between gap-1 border-t border-[var(--line)] py-5 text-[13px] text-fog sm:flex-row">
          <p>© {YEAR} Mathias Matejčík</p>
          <p>Design &amp; code by me</p>
        </div>
      </div>
    </footer>
  )
}
