'use client'
import { ScrollText } from './fx/primitives'

export default function About() {
  return (
    <section id="about" className="py-28 md:py-44">
      <div className="container-wide">
        <ScrollText
          className="max-w-[24ch] font-display text-[clamp(2rem,4.6vw,4.4rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink"
          text="My clients are mostly small Slovak businesses: a mountain chalet, a roofer, a furniture maker, an airport car park. I do their brand, website and booking system, so they deal with one person from start to finish."
        />
      </div>
    </section>
  )
}
