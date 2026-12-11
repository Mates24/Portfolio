'use client'
import { useRef } from 'react'
import Image from 'next/image'
import { motion, useAnimationFrame, useInView } from 'framer-motion'
import { ArrowUpRight, EASE_OUT, FadeUp, RevealLines, useScrollProgress } from './fx/primitives'

const LOGBOOK_URL = 'https://apps.apple.com/us/app/logbook-digital-yacht-log/id6762569859'

/* ── Sea ─────────────────────────────────────────────────────────────────────
   Three wave layers drawn as SVG paths and recomputed every frame. The front
   layer is the yellow of the contact section below, so the sea becomes the
   next section. A small sloop rides the front wave; scrolling moves it across. */
const W = 1000
const H = 220
const LAYERS = [
  { base: 70,  amp: [9, 5],  k: [0.011, 0.023],  speed: [0.35, -0.22], fill: '#2a5bb8' },
  { base: 108, amp: [11, 6], k: [0.008, 0.019],  speed: [-0.28, 0.3],  fill: '#173f8a' },
  { base: 150, amp: [12, 5], k: [0.0065, 0.017], speed: [0.42, -0.25], fill: '#f2c230' },
] as const
const FRONT = LAYERS.length - 1

function waveY(layer: number, x: number, t: number) {
  const l = LAYERS[layer]
  return l.base + Math.sin(x * l.k[0] + t * l.speed[0] * 2) * l.amp[0] + Math.sin(x * l.k[1] + t * l.speed[1] * 2 + layer) * l.amp[1]
}

function wavePath(layer: number, t: number) {
  let d = `M0 ${H} L0 ${waveY(layer, 0, t).toFixed(1)}`
  for (let x = 20; x <= W; x += 20) d += ` L${x} ${waveY(layer, x, t).toFixed(1)}`
  return `${d} L${W} ${H} Z`
}

export function Sea({ drift = false }: { drift?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const paths = useRef<(SVGPathElement | null)[]>([])
  const boat = useRef<SVGGElement>(null)
  const inView = useInView(wrap, { margin: '100px' })
  const progress = useScrollProgress({ target: wrap, offset: ['start end', 'end start'] })

  useAnimationFrame((ms) => {
    if (!inView) return
    const t = ms / 1000
    LAYERS.forEach((_, i) => paths.current[i]?.setAttribute('d', wavePath(i, t)))
    // On a page without scrolling the boat drifts back and forth by itself.
    const x = drift ? W / 2 + Math.sin(t * 0.12) * W * 0.36 : 90 + progress.get() * (W - 180)
    const y = waveY(FRONT, x, t)
    const slope = (waveY(FRONT, x + 6, t) - waveY(FRONT, x - 6, t)) / 12
    boat.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 3.5).toFixed(1)}) rotate(${((Math.atan(slope) * 180) / Math.PI).toFixed(2)})`)
  })

  return (
    <div ref={wrap} aria-hidden className="relative -mb-px h-[clamp(150px,22vw,320px)] w-full">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {LAYERS.map((l, i) => (
          <g key={i}>
            {i === FRONT && (
              // The boat sits between the last two layers so the yellow water laps over the hull.
              <g ref={boat} transform={`translate(${W / 2} ${l.base})`}>
                <path d="M0 -6 L0 -58 L-21 -7 Z" fill="#eceff2" />
                <path d="M3 -52 L23 -6 L3 -6 Z" fill="#eceff2" fillOpacity="0.85" />
                <path d="M-26 -5 L30 -5 L21 5 L-20 5 Z" fill="#03070d" />
              </g>
            )}
            <path ref={(el) => { paths.current[i] = el }} d={wavePath(i, 0)} fill={l.fill} />
          </g>
        ))}
      </svg>
    </div>
  )
}

/* ── LogBook card ─────────────────────────────────────────────────────────── */
function LogBookCard() {
  return (
    <motion.a
      href={LOGBOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 40, rotate: 1.5 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease: EASE_OUT }}
      className="group flex flex-col overflow-hidden rounded-[22px] bg-[#d6ccb4] text-graphite sm:flex-row"
    >
      <div className="relative aspect-square w-full shrink-0 sm:w-[42%]">
        <Image src="/projects/logbook.png" alt="LogBook app icon" fill sizes="(max-width: 640px) 100vw, 300px" className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]" />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-8 p-6 md:p-8">
        <div>
          <p className="type-wide text-[clamp(1.6rem,2.6vw,2.4rem)]">So I built LogBook.</p>
          <p className="mt-4 text-[16px] leading-relaxed text-[rgba(15,18,23,0.75)]">
            A digital yacht logbook for skippers and charter crews: voyages, crew, maps, statistics and PDF export. Designed and built by me.
          </p>
        </div>
        <span className="flex items-center gap-3 text-[15px] font-semibold">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-graphite text-signal transition-transform duration-500 ease-[var(--ease-out)] group-hover:rotate-45">
            <ArrowUpRight className="h-4 w-4" />
          </span>
          On the App Store
        </span>
      </div>
    </motion.a>
  )
}

export default function Skipper() {
  return (
    <section id="skipper" className="relative overflow-hidden bg-flag pt-24 text-ink md:pt-36">
      <div className="container-wide">
        <RevealLines className="type-wide text-[clamp(2.3rem,6.4vw,6.6rem)]" lines={['I hold a', 'captain’s license.']} />

        <div className="mt-14 grid grid-cols-1 items-start gap-12 md:mt-20 lg:grid-cols-12 lg:gap-16">
          <FadeUp className="space-y-6 text-[clamp(1.1rem,1.5vw,1.3rem)] leading-relaxed text-[rgba(236,239,242,0.88)] lg:col-span-5">
            <p>Liptov is about as far from the sea as Slovakia gets, but I spend as much time on the water as I can.</p>
            <p>On a boat you plan the passage, check everything twice and stay calm when the weather turns. I try to run projects the same way.</p>
          </FadeUp>
          <div className="lg:col-span-7">
            <LogBookCard />
          </div>
        </div>
      </div>

      <div className="mt-16 md:mt-24">
        <Sea />
      </div>
    </section>
  )
}
