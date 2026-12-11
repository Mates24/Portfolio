'use client'
import { useRef } from 'react'
import Image from 'next/image'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { PROJECTS, type Project } from '@/lib/data'
import { ArrowUpRight, FadeUp, SectionTitle, useScrollProgress } from './fx/primitives'

function Card({
  project,
  index,
  total,
  progress,
}: {
  project: Project
  index: number
  total: number
  progress: MotionValue<number>
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Entry: the card swings up from a tilted plane
  const enter    = useScrollProgress({ target: ref, offset: ['start end', 'start start'] })
  const rotateX  = useTransform(enter, [0, 1], [22, 0])
  const imgScale = useTransform(enter, [0, 1], [1.12, 1])

  // Stack: card i pins at progress i/(total-1); the next card covers it one step later.
  const step        = 1 / (total - 1)
  const start       = Math.min(index * step, 1)
  const isLast      = index === total - 1
  const targetScale = 1 - (total - index - 1) * 0.04
  const scale       = useTransform(progress, isLast ? [0, 1] : [start, 1], [1, targetScale])
  const dim         = useTransform(progress, isLast ? [0, 1] : [start + step * 0.3, Math.min(start + step, 1)], [0, isLast ? 0 : 0.6])

  const isContain = project.imageFit === 'contain'
  const isBrowser = project.imageFit === 'browser'

  return (
    <div ref={ref} className="sticky top-0 flex h-[100svh] items-center justify-center">
      <motion.a
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ scale, rotateX, top: `calc(${index * 14}px - 2vh)`, transformPerspective: 1400, transformOrigin: '50% 0%', ['--glow' as string]: project.accent }}
        className="group relative grid h-[min(80svh,660px)] w-full grid-rows-[45%_1fr] overflow-hidden rounded-2xl border border-[var(--line)] bg-abyss transition-[border-color,box-shadow] duration-700 hover:border-[rgba(var(--glow),0.45)] hover:shadow-[0_0_90px_-20px_rgba(var(--glow),0.45)] md:grid-cols-[1fr_1.45fr] md:grid-rows-1"
      >
        <div className="order-2 flex flex-col justify-between p-6 md:order-1 md:p-10">
          <p className="text-[14px] text-fog">{project.category}</p>

          <div>
            <h3 className="font-display text-[clamp(2rem,4.2vw,3.75rem)] font-semibold leading-[1] tracking-[-0.035em] text-ink">
              {project.title}
            </h3>
            <p className="mt-4 line-clamp-3 max-w-[46ch] text-[15px] text-mist md:line-clamp-none">{project.desc}</p>
            <p className="mt-4 hidden max-w-[46ch] text-[14px] text-fog md:block">{project.tags.join(', ')}</p>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[15px] text-ink">
            <span className="link-line">{project.cta}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>

        {isBrowser ? (
          /* Website: the whole screenshot in a browser-window frame, never cropped */
          <div
            className="relative order-1 flex items-center justify-center overflow-hidden px-5 pt-5 md:order-2 md:p-8 lg:p-10"
            style={{ background: `radial-gradient(80% 70% at 50% 55%, rgba(${project.accent},0.16), transparent 70%), #0b1422` }}
          >
            <motion.div
              className="w-full max-w-[760px] overflow-hidden rounded-xl border border-[var(--line-bright)] bg-[#11161f] shadow-[0_30px_70px_-25px_rgba(0,0,0,0.8)] transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-y-1.5"
              style={{ scale: imgScale }}
            >
              <div className="flex h-7 items-center gap-1.5 border-b border-[var(--line)] px-3 md:h-8">
                <span className="h-2 w-2 rounded-full bg-[rgba(236,239,242,0.18)]" />
                <span className="h-2 w-2 rounded-full bg-[rgba(236,239,242,0.18)]" />
                <span className="h-2 w-2 rounded-full bg-[rgba(236,239,242,0.18)]" />
                <span className="ml-3 truncate rounded-md bg-[rgba(236,239,242,0.06)] px-2.5 py-0.5 text-[11px] text-fog md:text-[12px]">
                  {new URL(project.href).hostname.replace(/^www\./, '')}
                </span>
              </div>
              <Image
                src={project.image}
                alt={`${project.title} website`}
                width={1600}
                height={1000}
                sizes="(max-width: 768px) 100vw, 55vw"
                className="block h-auto w-full"
              />
            </motion.div>
          </div>
        ) : (
          <div className="relative order-1 overflow-hidden md:order-2" style={{ background: project.imageBg ?? '#0b1422' }}>
            <motion.div className="absolute inset-0" style={{ scale: imgScale }}>
              <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.04]">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className={isContain ? 'object-contain p-[12%] md:p-[16%]' : 'object-cover'}
                />
              </div>
            </motion.div>
          </div>
        )}

        <motion.div className="pointer-events-none absolute inset-0 z-20 bg-void" style={{ opacity: dim }} />
      </motion.a>
    </div>
  )
}

export default function Projects() {
  const stack = useRef<HTMLDivElement>(null)
  const progress = useScrollProgress({ target: stack, offset: ['start start', 'end end'] })

  return (
    <section id="work" className="pt-12 md:pt-20">
      <div className="container-wide">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-16">
          <SectionTitle lines={['Things I have', 'designed and built']} className="lg:col-span-7" />
          <FadeUp delay={0.1} className="lg:col-span-5">
            <p className="max-w-[40ch] text-mist lg:ml-auto">
              Apps, online shops, websites and brands, for clients and for myself. Scroll through the stack.
            </p>
          </FadeUp>
        </div>

        <div ref={stack} className="relative">
          {PROJECTS.map((p, i) => (
            <Card key={p.slug} project={p} index={i} total={PROJECTS.length} progress={progress} />
          ))}
        </div>
      </div>
    </section>
  )
}
