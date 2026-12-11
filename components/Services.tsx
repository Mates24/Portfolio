'use client'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useSpring } from 'framer-motion'
import { EASE_OUT, SectionTitle } from './fx/primitives'

const SERVICES = [
  {
    title: 'Websites and e\u2011shops',
    desc:  'Product catalogues, booking systems and admin panels that the owner can run alone. Usually Next.js with PostgreSQL, sometimes WordPress when the client already lives there.',
  },
  {
    title: 'Mobile apps',
    desc:  'One React Native codebase for iOS and Android, from the first sketch through subscriptions to the App Store and Google Play.',
  },
  {
    title: 'Brand and packaging',
    desc:  'Logos, labels and visual identities drawn in Illustrator, with the rules written down so the next designer can follow them.',
  },
]

// Needle bearing for each service, in degrees from north
const BEARINGS = [-50, 0, 50]

/* A compass-style dial: 72 ticks, cardinal marks, and a needle that swings to the active service. */
function Dial({ active }: { active: number }) {
  // Rotate with an SVG transform attribute so the needle pivots on the dial centre (0,0).
  const bearing = useSpring(BEARINGS[active], { stiffness: 70, damping: 11 })
  useEffect(() => { bearing.set(BEARINGS[active]) }, [active, bearing])
  const needle = useRef<SVGGElement>(null)
  useMotionValueEvent(bearing, 'change', (b) => needle.current?.setAttribute('transform', `rotate(${b})`))
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <svg viewBox="-110 -110 220 220" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle r="104" fill="none" stroke="rgba(236,239,242,0.14)" />
        {Array.from({ length: 72 }).map((_, i) => {
          const major = i % 18 === 0
          const mid = i % 6 === 0
          return (
            <line
              key={i}
              x1="0" y1={-104} x2="0" y2={major ? -90 : mid ? -95 : -99}
              stroke={major ? 'rgba(236,239,242,0.8)' : 'rgba(236,239,242,0.32)'}
              strokeWidth={major ? 1.4 : 0.8}
              transform={`rotate(${i * 5})`}
            />
          )
        })}
        {['N', 'E', 'S', 'W'].map((c, i) => (
          <text key={c} x="0" y={-79} textAnchor="middle" dominantBaseline="middle" fontSize="7" fill="rgba(236,239,242,0.55)" transform={`rotate(${i * 90}) `}>
            {c}
          </text>
        ))}
        <circle r="62" fill="none" stroke="rgba(236,239,242,0.08)" />
        <g ref={needle} transform={`rotate(${BEARINGS[0]})`}>
          <line x1="0" y1="18" x2="0" y2="-86" stroke="#f2c230" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M0 -92 L4 -82 L-4 -82 Z" fill="#f2c230" />
        </g>
        <circle r="3" fill="#f2c230" />
      </svg>
      <div className="absolute inset-0 flex items-end justify-center pb-[24%]">
        <p className="type-wide text-[clamp(2.2rem,5vw,3.8rem)] tabular-nums text-ink">
          {String(active + 1).padStart(2, '0')}<span className="text-fog">/03</span>
        </p>
      </div>
    </div>
  )
}

export default function Services() {
  const [active, setActive] = useState(0)

  return (
    <section className="py-24 md:py-36">
      <div className="container-wide">
        <SectionTitle lines={['What I make']} />

        <div className="mt-14 grid grid-cols-1 items-center gap-14 md:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Dial active={active} />
          </div>

          <div className="lg:col-span-7">
            <ul>
              {SERVICES.map((s, i) => (
                <li key={s.title} className="border-t border-[var(--line)] last:border-b">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i) }}
                    aria-expanded={active === i}
                    className="flex w-full items-baseline gap-5 py-6 text-left md:py-8"
                  >
                    <span className={`type-meta transition-colors duration-500 ${active === i ? 'text-signal' : 'text-fog'}`}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={`type-wide text-[clamp(1.4rem,2.8vw,2.5rem)] transition-colors duration-500 ${active === i ? 'text-ink' : 'text-fog'}`}>
                      {s.title}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {active === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[52ch] pb-8 pl-10 text-[17px] leading-relaxed text-mist md:pl-12">{s.desc}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
