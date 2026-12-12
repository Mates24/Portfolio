'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { finishIntro } from '@/lib/intro'
import { EASE_OUT } from './fx/primitives'

const MIN_MS = 1300 // long enough for the boat to cross, short enough not to annoy

/* Loading screen: the yellow of the brand with the wordmark and a small boat
   sailing along a horizon line. It lifts away like a curtain into the hero. */
export default function Intro() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    // Already played during this visit: skip straight to the page.
    let seen = false
    try { seen = !!sessionStorage.getItem('intro-seen') } catch {}
    if (seen) {
      // CSS already hides the screen (html.intro-seen); unmount it and let the hero rise.
      queueMicrotask(() => {
        setVisible(false)
        finishIntro()
      })
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.style.overflow = 'hidden'
    let cancelled = false
    const wait = new Promise((r) => setTimeout(r, reduce ? 200 : MIN_MS))
    Promise.all([wait, document.fonts?.ready]).then(() => {
      if (cancelled) return
      setVisible(false)
      finishIntro()
      document.documentElement.style.overflow = ''
      try { sessionStorage.setItem('intro-seen', '1') } catch {}
    })
    return () => {
      cancelled = true
      document.documentElement.style.overflow = ''
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          aria-hidden
          className="intro-fallback fixed inset-0 z-[100] flex flex-col items-center justify-center bg-signal text-void"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        >
          <p className="type-wide text-[clamp(1.8rem,5vw,3.6rem)] leading-none">
            Mathias<span className="text-flag">.</span>dev
          </p>
          <div className="relative mt-8 h-8 w-[min(260px,60vw)]">
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-void" />
            {/* The track is the line minus the boat's width, so the whole hull stays on the line. */}
            <div className="absolute inset-y-0 left-0 right-7">
              <motion.svg
                viewBox="-16 -30 32 30"
                className="absolute bottom-[1px] h-7 w-7"
                initial={{ left: '0%' }}
                animate={{ left: '100%' }}
                transition={{ duration: MIN_MS / 1000, ease: [0.45, 0, 0.25, 1] }}
              >
              <path d="M-1 -4 L-1 -28 L-12 -4 Z" fill="currentColor" />
              <path d="M2 -25 L12 -4 L2 -4 Z" fill="currentColor" />
                <path d="M-15 -3 L15 -3 L10 2 L-11 2 Z" fill="currentColor" />
              </motion.svg>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
