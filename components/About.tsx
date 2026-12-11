'use client'
import { motion } from 'framer-motion'
import { EASE_OUT, FadeUp } from './fx/primitives'

/* A sailed route drawn under a phrase: the track draws itself in, from a start waypoint to a finish. */
function Route({ children }: { children: string }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative">{children}</span>
      <svg aria-hidden viewBox="0 0 200 24" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.32em] left-0 h-[0.36em] w-full overflow-visible">
        <motion.path
          d="M4 14 C 40 4, 70 22, 104 12 S 168 6, 194 14"
          fill="none"
          stroke="#ff8a4c"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ delay: 0.3, duration: 1.4, ease: EASE_OUT }}
        />
      </svg>
      <motion.span
        aria-hidden
        className="absolute -bottom-[0.24em] -right-[0.18em] h-[0.2em] w-[0.2em] rounded-full border-[0.05em] border-[#ff8a4c] bg-void"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: '-120px' }}
        transition={{ delay: 1.5, duration: 0.4, ease: EASE_OUT }}
      />
    </span>
  )
}

export default function About() {
  return (
    <section id="about" className="py-28 md:py-44">
      <div className="container-wide">
        <FadeUp>
          <p className="type-wide max-w-[17ch] text-[clamp(2rem,5vw,4.8rem)] leading-[1.02] text-ink">
            A chalet, a roofer, a furniture maker and an airport car park. I do their brand, website and booking
            system, so they talk to <Route>just me</Route>.
          </p>
        </FadeUp>
      </div>
    </section>
  )
}
