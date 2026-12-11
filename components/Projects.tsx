'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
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
  const [active, setActive] = useState(0)
  const rows = useRef<(HTMLLIElement | null)[]>([])

  // While scrolling, the row crossing the middle of the screen is the one previewed.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { rootMargin: '-48% 0px -48% 0px' },
    )
    rows.current.forEach((r) => r && obs.observe(r))
    return () => obs.disconnect()
  }, [])

  return (
    <section id="work" className="py-24 md:py-36">
      <div className="container-wide">
        <SectionTitle lines={['Selected work']} />

        <div className="mt-14 grid grid-cols-1 gap-12 md:mt-20 lg:grid-cols-12 lg:gap-14">
          <ul className="lg:col-span-7">
            {PROJECTS.map((p, i) => (
              <li
                key={p.slug}
                ref={(el) => { rows.current[i] = el }}
                data-index={i}
                className={`border-t border-[var(--line)] ${i === PROJECTS.length - 1 ? 'border-b' : ''}`}
              >
                <FadeUp delay={Math.min(i, 4) * 0.04} y={16}>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i) }}
                    onFocus={() => setActive(i)}
                    className="group flex gap-4 py-8 outline-none md:gap-6 md:py-10"
                  >
                    <span className={`w-8 shrink-0 pt-2 text-[15px] tabular-nums transition-colors duration-500 md:w-10 ${active === i ? 'text-signal' : 'text-fog'}`}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className={`font-display text-[clamp(1.9rem,3.6vw,3.2rem)] font-semibold leading-[1.02] tracking-[-0.035em] transition-[color,transform] duration-500 ease-[var(--ease-out)] lg:group-hover:translate-x-1.5 ${active === i ? 'text-ink' : 'text-ink lg:text-fog'}`}>
                          {p.title}
                        </h3>
                        <ArrowUpRight className="mt-2 h-5 w-5 shrink-0 text-mist transition-[transform,color] duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                      </div>
                      <p className="mt-3 max-w-[48ch] text-[16px] leading-relaxed text-mist">{p.summary}</p>
                      <p className="mt-2 text-[15px] text-fog">{p.kind}</p>

                      {/* Phones and tablets: the picture sits in the row */}
                      <div className="mt-6 lg:hidden">
                        <Shot project={p} sizes="(max-width: 1024px) 100vw, 1px" />
                      </div>
                    </div>
                  </a>
                </FadeUp>
              </li>
            ))}
          </ul>

          {/* Desktop: a pinned preview that shows the active project */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[22vh]">
              <div className="relative aspect-[16/11]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={PROJECTS[active].slug}
                    className="absolute inset-x-0 top-0"
                    initial={{ opacity: 0, y: 24, clipPath: 'inset(12% 0% 0% 0% round 12px)' }}
                    animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 12px)' }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.55, ease: EASE_OUT }}
                  >
                    <Shot project={PROJECTS[active]} sizes="(max-width: 1280px) 40vw, 520px" />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
