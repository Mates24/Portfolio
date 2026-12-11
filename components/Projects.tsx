'use client'
import { useRef } from 'react'
import Image from 'next/image'
import { motion, useTransform } from 'framer-motion'
import { PROJECTS, type Project } from '@/lib/data'
import { ArrowUpRight, EASE_OUT, useScrollProgress } from './fx/primitives'

const hostname = (href: string) => new URL(href).hostname.replace(/^www\./, '')

/* The project picture at 16:10: websites whole inside a browser frame, other work as-is. */
function Shot({ project, sizes, wide = false }: { project: Project; sizes: string; wide?: boolean }) {
  if (project.imageFit === 'browser') {
    return (
      <div className="overflow-hidden rounded-lg border border-[rgba(236,239,242,0.14)] bg-[#1b1f27]">
        <div className="flex h-6 items-center gap-1.5 border-b border-[rgba(236,239,242,0.08)] px-3">
          <span className="h-1.5 w-1.5 rounded-full bg-[rgba(236,239,242,0.25)]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[rgba(236,239,242,0.25)]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[rgba(236,239,242,0.25)]" />
          <span className="ml-2.5 truncate text-[11px] text-[#8b93a0]">{hostname(project.href)}</span>
        </div>
        <Image src={project.image} alt={`${project.title} website`} width={1600} height={1000} sizes={sizes} className="block h-auto w-full" />
      </div>
    )
  }
  return (
    <div className={`relative overflow-hidden rounded-lg ${wide ? 'aspect-[16/10] md:aspect-[21/9]' : 'aspect-[16/10]'}`} style={{ background: project.imageBg ?? '#1b1f27' }}>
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

/* Four-point compass star used as a separator in the scrolling line. */
function CompassStar() {
  return (
    <svg viewBox="-10 -10 20 20" className="h-[0.42em] w-[0.42em] shrink-0 text-signal" aria-hidden>
      <path d="M0 -10 L2.2 -2.2 L10 0 L2.2 2.2 L0 10 L-2.2 2.2 L-10 0 L-2.2 -2.2 Z" fill="currentColor" />
    </svg>
  )
}

/* A project card: picture on top, a chart-scale ruler, then the caption. */
function Ticket({ project, index, featured }: { project: Project; index: number; featured: boolean }) {
  return (
    <motion.a
      href={project.href}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 50, rotate: featured ? 0 : index % 2 ? 1.2 : -1.2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1, ease: EASE_OUT }}
      className={`group relative block rounded-[22px] bg-graphite text-ink ${featured ? 'md:col-span-2' : ''}`}
    >
      <div className={featured ? 'p-4 md:p-8' : 'p-4 md:p-6'}>
        <div className="transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-y-1.5 group-hover:scale-[1.01]">
          <Shot project={project} wide={featured} sizes={featured ? '(max-width: 768px) 100vw, 1200px' : '(max-width: 768px) 100vw, 600px'} />
        </div>
      </div>

      {/* chart-scale ruler between picture and caption */}
      <div aria-hidden className={`relative h-3 ${featured ? 'mx-4 md:mx-8' : 'mx-4 md:mx-6'}`}>
        <div className="absolute inset-x-0 top-0 h-px bg-[rgba(236,239,242,0.2)]" />
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: 'repeating-linear-gradient(to right, rgba(236,239,242,0.25) 0 1px, transparent 1px 8px)' }} />
        <div className="absolute inset-x-0 top-0 h-3 text-[rgba(236,239,242,0.5)] transition-colors duration-500 group-hover:text-signal" style={{ background: 'repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 64px)' }} />
      </div>

      <div className={`flex items-start justify-between gap-6 ${featured ? 'p-6 md:p-8' : 'p-6'}`}>
        <div className="min-w-0">
          <p className="type-meta flex gap-4 text-[#8b93a0]">
            <span className="text-signal">{String(index + 1).padStart(2, '0')}</span>
            <span>{project.kind}</span>
          </p>
          <h3 className={`type-wide mt-3 ${featured ? 'text-[clamp(1.8rem,4vw,3.6rem)]' : 'text-[clamp(1.5rem,2.6vw,2.2rem)]'}`}>
            {project.title}
          </h3>
          <p className="mt-3 max-w-[52ch] text-[15.5px] leading-relaxed text-[#b4bcc6]">{project.summary}</p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal text-void transition-transform duration-500 ease-[var(--ease-out)] group-hover:rotate-45">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </motion.a>
  )
}

export default function Projects() {
  const ref = useRef<HTMLDivElement>(null)
  const progress = useScrollProgress({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(progress, [0, 1], ['0%', '-35%'])

  return (
    <section id="work" className="overflow-hidden bg-paper pb-24 pt-16 text-graphite md:pb-36 md:pt-24">
      {/* Giant line that slides sideways as you scroll */}
      <div ref={ref} aria-hidden className="whitespace-nowrap">
        <motion.div style={{ x }} className="type-wide flex items-center gap-[0.35em] text-[clamp(4rem,14vw,14rem)] leading-none">
          {[0, 1, 2].map((k) => (
            <span key={k} className="flex items-center gap-[0.35em]">
              <span>Selected work</span>
              <CompassStar />
            </span>
          ))}
        </motion.div>
      </div>
      <h2 className="sr-only">Selected work</h2>

      <div className="container-wide mt-12 grid grid-cols-1 gap-6 md:mt-20 md:grid-cols-2 md:gap-8">
        {PROJECTS.map((p, i) => (
          <Ticket
            key={p.slug}
            project={p}
            index={i}
            // First card is wide; the last one too when the rest would leave it alone in its row.
            featured={i === 0 || (i === PROJECTS.length - 1 && (PROJECTS.length - 1) % 2 === 1)}
          />
        ))}
      </div>
    </section>
  )
}
