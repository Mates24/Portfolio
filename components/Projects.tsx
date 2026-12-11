'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { PROJECTS, type Project } from '@/lib/data'
import { ArrowUpRight, EASE_OUT, FadeUp, SectionTitle } from './fx/primitives'

const hostname = (href: string) => new URL(href).hostname.replace(/^www\./, '')

/* The project picture at 16:10: websites whole inside a browser frame, other work as-is. */
function Shot({ project, sizes }: { project: Project; sizes: string }) {
  if (project.imageFit === 'browser') {
    return (
      <div className="overflow-hidden rounded-xl border border-[var(--line-bright)] bg-[#11161f]">
        <div className="flex h-7 items-center gap-1.5 border-b border-[var(--line)] px-3">
          <span className="h-2 w-2 rounded-full bg-[rgba(236,239,242,0.2)]" />
          <span className="h-2 w-2 rounded-full bg-[rgba(236,239,242,0.2)]" />
          <span className="h-2 w-2 rounded-full bg-[rgba(236,239,242,0.2)]" />
          <span className="ml-3 truncate text-[12px] text-fog">{hostname(project.href)}</span>
        </div>
        <Image src={project.image} alt={`${project.title} website`} width={1600} height={1000} sizes={sizes} className="block h-auto w-full" />
      </div>
    )
  }
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[var(--line-bright)]" style={{ background: project.imageBg ?? '#0b1422' }}>
      <Image
        src={project.image}
        alt={project.title}
        fill
        sizes={sizes}
        className={project.imageFit === 'contain' ? 'object-contain p-[14%]' : 'object-cover'}
      />
    </div>
  )
}

export default function Projects() {
  const [active, setActive] = useState<number | null>(null)

  // Scrolling moves rows out from under a still mouse without any pointer event, so close the preview;
  // it reopens on the next mouse move over a row.
  useEffect(() => {
    const close = () => setActive(null)
    window.addEventListener('scroll', close, { passive: true })
    return () => window.removeEventListener('scroll', close)
  }, [])

  // Cursor-following preview (desktop only)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 26, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 220, damping: 26, mass: 0.6 })

  return (
    <section id="work" className="py-24 md:py-36">
      <div className="container-wide">
        <SectionTitle lines={['Selected work']} />

        <ul
          className="mt-14 md:mt-20"
          onPointerMove={(e) => { x.set(e.clientX); y.set(e.clientY) }}
          onPointerLeave={() => setActive(null)}
        >
          {PROJECTS.map((p, i) => {
            const dimmed = active !== null && active !== i
            return (
              <li key={p.slug} className={`border-t border-[var(--line)] ${i === PROJECTS.length - 1 ? 'border-b' : ''}`}>
                <FadeUp delay={Math.min(i, 4) * 0.04} y={16}>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerMove={(e) => { if (e.pointerType === 'mouse' && active !== i) setActive(i) }}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className="group grid grid-cols-12 items-baseline gap-x-4 gap-y-3 py-8 outline-none transition-opacity duration-500 md:py-10"
                    style={{ opacity: dimmed ? 0.3 : 1 }}
                  >
                    <span className="col-span-2 text-[15px] tabular-nums text-fog md:col-span-1">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="col-span-10 font-display text-[clamp(1.9rem,4.2vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-2 group-focus-visible:translate-x-2 md:col-span-5">
                      {p.title}
                    </h3>
                    <p className="col-span-12 text-[16px] leading-relaxed text-mist md:col-span-4">
                      {p.summary}
                    </p>
                    <span className="col-span-12 flex items-center justify-between gap-3 text-[15px] text-mist md:col-span-2 md:justify-end">
                      {p.kind}
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-ink transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>

                    {/* Phones and tablets: the picture sits in the row */}
                    <div className="col-span-12 mt-3 lg:hidden">
                      <Shot project={p} sizes="(max-width: 1024px) 100vw, 1px" />
                    </div>
                  </a>
                </FadeUp>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Desktop: preview of the hovered project follows the cursor */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[440px] lg:block"
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-115%' }}
      >
        <AnimatePresence mode="popLayout">
          {active !== null && (
            <motion.div
              key={PROJECTS[active].slug}
              initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]"
            >
              <Shot project={PROJECTS[active]} sizes="440px" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
