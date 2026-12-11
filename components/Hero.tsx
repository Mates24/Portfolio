'use client'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { motion, useTransform } from 'framer-motion'
import { useIntroDone } from '@/lib/intro'
import { EASE_OUT, useScrollProgress } from './fx/primitives'

const OceanScene = dynamic(() => import('./three/OceanScene'), { ssr: false })

function LocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Bratislava' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 20_000)
    return () => clearInterval(id)
  }, [])
  return <span suppressHydrationWarning>{time}</span>
}

// Hero entrance runs as variants, started once the loading screen lifts.
const rise = (delay: number) => ({
  variants: {
    hidden: { y: '140%' },
    show:   { y: '0%', transition: { delay, duration: 1.1, ease: EASE_OUT } },
  },
})
const fade = (delay: number, extra: Record<string, number> = {}) => ({
  variants: {
    hidden: { opacity: 0, ...extra },
    show:   { opacity: 1, y: 0, scale: 1, transition: { delay, duration: 1, ease: EASE_OUT } },
  },
})

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(true)
  const ready = useIntroDone()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const progress = useScrollProgress({ target: ref, offset: ['start start', 'end start'] })
  const y       = useTransform(progress, [0, 1], ['0%', '30%'])
  const opacity = useTransform(progress, [0, 0.6], [1, 0])

  return (
    <section ref={ref} id="hero" className="relative h-[100svh] min-h-[620px] overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#03070d_0%,#06101c_55%,#081626_100%)]" />
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, ease: EASE_OUT }}
      >
        <OceanScene active={active} />
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-void to-transparent" />

      <motion.div style={{ y, opacity }} initial="hidden" animate={ready ? 'show' : 'hidden'} className="relative z-10 flex h-full flex-col justify-end pb-8 md:pb-10">
        <div className="container-wide">
          <motion.p
            className="mb-5 max-w-[40ch] text-[clamp(1rem,1.3vw,1.2rem)] leading-relaxed text-mist md:mb-7"
            {...fade(0.5, { y: 12 })}
          >
            Designer and developer of websites, booking systems and mobile apps. Skipper on the side.
          </motion.p>

          <div className="flex items-end justify-between gap-6">
            <h1 className="type-wide text-[clamp(2.6rem,10vw,10.5rem)] text-ink">
              <span className="-mt-[0.18em] block overflow-hidden pb-[0.04em] pt-[0.18em]">
                <motion.span className="block" {...rise(0.05)}>Mathias</motion.span>
              </span>
              <span className="-mt-[0.18em] block overflow-hidden pb-[0.04em] pt-[0.18em]">
                <motion.span className="block" {...rise(0.17)}>Matejčík</motion.span>
              </span>
            </h1>

            {/* Compass-bezel button: the tick ring turns on hover, the needle points down to the work */}
            <motion.a
              href="#work"
              aria-label="See my work"
              className="group relative mb-[1vw] hidden h-24 w-24 shrink-0 items-center justify-center rounded-full border border-[var(--line-bright)] text-ink transition-colors duration-500 hover:border-signal hover:text-signal md:flex lg:h-28 lg:w-28"
              {...fade(0.6, { scale: 0.8 })}
            >
              <svg viewBox="-50 -50 100 100" className="absolute inset-1.5 transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:rotate-90" aria-hidden>
                {Array.from({ length: 36 }).map((_, i) => (
                  <line key={i} x1="0" y1="-44" x2="0" y2={i % 9 === 0 ? -36 : -40} stroke="currentColor" strokeOpacity={i % 9 === 0 ? 0.9 : 0.35} strokeWidth="1.2" transform={`rotate(${i * 10})`} />
                ))}
              </svg>
              <svg viewBox="0 0 24 24" className="h-7 w-7 transition-transform duration-500 group-hover:translate-y-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 4v15M6 13l6 6 6-6" />
              </svg>
            </motion.a>
          </div>

          <motion.div
            className="type-meta mt-8 flex flex-col gap-2 border-t border-[var(--line)] pt-4 text-mist sm:flex-row sm:justify-between md:mt-10"
            {...fade(0.75)}
          >
            <span>Liptovský Mikuláš, SK</span>
            <span>Local time <LocalTime /></span>
            <a href="#contact" className="link-line w-fit text-ink">Start a project</a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
