'use client'
import { FadeUp, SectionTitle } from './fx/primitives'

const SERVICES = [
  {
    title: 'Websites and e-shops',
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

/* A measuring scale like the edge of a chart: minor ticks every 8 px, major every 64 px. */
function Ruler() {
  return (
    <div aria-hidden className="relative h-3 w-full">
      <div className="absolute inset-x-0 top-0 h-px bg-[var(--line-bright)]" />
      <div
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ background: 'repeating-linear-gradient(to right, rgba(236,239,242,0.22) 0 1px, transparent 1px 8px)' }}
      />
      <div
        className="absolute inset-x-0 top-0 h-3 text-[rgba(236,239,242,0.45)] transition-colors duration-500 group-hover:text-signal"
        style={{ background: 'repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 64px)' }}
      />
    </div>
  )
}

export default function Services() {
  return (
    <section className="py-24 md:py-36">
      <div className="container-wide">
        <SectionTitle lines={['What I make']} />

        <div className="mt-14 md:mt-20">
          {SERVICES.map((s, i) => (
            <FadeUp key={s.title} delay={i * 0.06} y={20}>
              <div className="group">
                <Ruler />
                <div className="grid grid-cols-1 gap-4 py-10 md:grid-cols-12 md:gap-8 md:py-14">
                  <h3 className="font-display text-[clamp(1.8rem,3.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink md:col-span-6">
                    {s.title}
                  </h3>
                  <p className="max-w-[46ch] text-[17px] leading-relaxed text-mist md:col-span-5 md:col-start-8">{s.desc}</p>
                </div>
              </div>
            </FadeUp>
          ))}
          <Ruler />
        </div>
      </div>
    </section>
  )
}
