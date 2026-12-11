'use client'
import { useRef } from 'react'
import { motion, type MotionValue, useTransform } from 'framer-motion'
import { SKILL_DOMAINS } from '@/lib/data'
import { SectionTitle, useScrollProgress } from './fx/primitives'

/* One domain as a giant line of tool names that slides with the scroll. Rows alternate direction,
   names alternate between solid and outlined, and a hovered name lights up yellow. */
function Row({ domain, index, progress }: { domain: (typeof SKILL_DOMAINS)[number]; index: number; progress: MotionValue<number> }) {
  const forward = index % 2 === 0
  const x = useTransform(progress, [0, 1], forward ? ['0%', '-28%'] : ['-28%', '0%'])
  // Repeat the list so the line always overfills the screen while it moves.
  const names = [...domain.skills, ...domain.skills].map(([name]) => name)

  return (
    <div className="border-t border-[var(--line)] py-6 md:py-8">
      <div className="container-wide flex items-baseline justify-between">
        <h3 className="type-meta text-mist">{domain.title}</h3>
        <p className="type-meta tabular-nums text-fog">{domain.skills.length} tools</p>
      </div>
      <motion.ul style={{ x }} className="mt-4 flex w-max gap-[0.45em] whitespace-nowrap pl-5 md:pl-12 text-[clamp(2.2rem,6.4vw,6.4rem)] md:mt-5">
        {names.map((name, i) => {
          const outlined = (i + index) % 2 === 1
          return (
            <li
              key={`${name}-${i}`}
              aria-hidden={i >= domain.skills.length || undefined}
              className={`type-wide cursor-default transition-colors duration-300 hover:text-signal ${
                outlined ? 'text-transparent [-webkit-text-stroke:1.5px_rgba(236,239,242,0.55)] hover:[-webkit-text-stroke-color:#f2c230]' : 'text-ink'
              }`}
            >
              {name}
            </li>
          )
        })}
      </motion.ul>
    </div>
  )
}

export default function Skills() {
  const ref = useRef<HTMLElement>(null)
  const progress = useScrollProgress({ target: ref, offset: ['start end', 'end start'] })

  return (
    <section id="skills" ref={ref} className="overflow-hidden py-24 md:py-36">
      <div className="container-wide flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionTitle lines={['Tools I work with']} />
        <p className="max-w-[34ch] text-[17px] leading-relaxed text-mist md:pb-2 md:text-right">
          What I reach for on client work, from the first sketch to the server it runs on.
        </p>
      </div>
      <div className="mt-14 border-b border-[var(--line)] md:mt-20">
        {SKILL_DOMAINS.map((d, i) => (
          <Row key={d.title} domain={d} index={i} progress={progress} />
        ))}
      </div>
    </section>
  )
}
