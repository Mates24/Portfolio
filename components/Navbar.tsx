'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { EMAIL } from '@/lib/data'
import { EASE_OUT } from './fx/primitives'

const NAV_LINKS = [
  { label: 'About',   href: '#about'   },
  { label: 'Work',    href: '#work'    },
  { label: 'Tools',   href: '#skills'  },
  { label: 'Sailing', href: '#skipper' },
  { label: 'Contact', href: '#contact' },
]

/* Menu icon: three small waves that ripple, folding into an × when open.
   Wave and × paths share the same commands (M Q T T) so they can morph. */
const wave = (y: number, amp: number) => `M3 ${y} Q6 ${y - amp} 9 ${y} T15 ${y} T21 ${y}`
const CROSS_A = 'M4 4 Q7 7 10 10 T16 16 T20 20'
const CROSS_B = 'M4 20 Q7 17 10 14 T16 8 T20 4'

function WaveMenu({ open }: { open: boolean }) {
  const lines = [
    { y: 6.5,  cross: CROSS_A, delay: 0 },
    { y: 12,   cross: null,    delay: 0.25 },
    { y: 17.5, cross: CROSS_B, delay: 0.5 },
  ]
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 overflow-visible" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
      {lines.map(({ y, cross, delay }) => (
        <motion.path
          key={y}
          initial={false}
          animate={
            open
              ? { d: cross ?? wave(y, 0), opacity: cross ? 1 : 0 }
              : { d: [wave(y, 1.6), wave(y, -1.6), wave(y, 1.6)], opacity: 1 }
          }
          transition={
            open
              ? { duration: 0.45, ease: EASE_OUT }
              : { d: { duration: 2.6, ease: 'easeInOut', repeat: Infinity, delay }, opacity: { duration: 0.2 } }
          }
        />
      ))}
    </svg>
  )
}

export default function Navbar() {
  const [scrolled,   setScrolled]   = useState(false)
  const [active,     setActive]     = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observers: IntersectionObserver[] = []
    // Hero is observed too so no link stays highlighted at the top of the page.
    ;['#hero', ...NAV_LINKS.map((l) => l.href)].forEach((href) => {
      const el = document.getElementById(href.slice(1))
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(href.slice(1)) },
        { rootMargin: '-45% 0px -50% 0px' },
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const pill = 'rounded-full border border-[var(--line)] bg-[rgba(3,7,13,0.72)] backdrop-blur-md'

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div className={`container-wide flex items-center justify-between transition-[height] duration-500 ${scrolled ? 'h-[68px]' : 'h-[84px]'}`}>
          <a
            href="#hero"
            aria-label="Mathias.dev, back to top"
            className={`type-wide flex h-11 items-center px-5 text-[15px] leading-none transition-colors duration-300 ${mobileOpen ? 'border border-transparent text-void' : `${pill} text-ink`}`}
          >
            Mathias<span className={mobileOpen ? 'text-void' : 'text-signal'}>.</span>dev
          </a>

          <div className="hidden items-center gap-2 md:flex">
            <nav className={`flex h-11 items-center p-1 ${pill}`}>
              {NAV_LINKS.filter((l) => l.href !== '#contact').map(({ label, href }) => {
                const on = active === href.slice(1)
                return (
                  <a key={href} href={href} className={`relative flex h-full items-center rounded-full px-4 text-[14px] transition-colors duration-300 ${on ? 'text-void' : 'text-mist hover:text-ink'}`}>
                    {on && (
                      <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                    )}
                    <span className="relative">{label}</span>
                  </a>
                )
              })}
            </nav>
            <a
              href="#contact"
              className={`group flex h-11 items-center gap-2 rounded-full pl-5 pr-4 text-[14px] font-semibold transition-colors duration-300 ${active === 'contact' ? 'bg-void text-signal' : 'bg-signal text-void hover:bg-ink'}`}
            >
              Contact
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </a>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className={`flex h-11 w-11 items-center justify-center md:hidden ${mobileOpen ? 'rounded-full bg-void text-ink' : `${pill} text-ink`}`}
          >
            <WaveMenu open={mobileOpen} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-signal px-5 pb-10 pt-28 text-void md:hidden"
          >
            <nav className="flex flex-col">
              {NAV_LINKS.map(({ label, href }, i) => (
                <motion.a
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: EASE_OUT }}
                  className="type-wide border-b-2 border-void py-3 text-[clamp(2.2rem,11vw,3.4rem)]"
                >
                  {label}
                </motion.a>
              ))}
            </nav>
            <a href={`mailto:${EMAIL}`} className="text-[16px] font-semibold underline underline-offset-4">{EMAIL}</a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
