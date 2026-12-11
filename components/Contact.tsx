'use client'
import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EMAIL } from '@/lib/data'
import { ArrowUpRight, EASE_OUT, FadeUp, RevealLines } from './fx/primitives'

type FormState = 'idle' | 'loading' | 'success' | 'error'

const TOPICS = ['Website', 'E-shop', 'Mobile app', 'Booking system', 'Brand and design', 'Something else']

const inputCls = 'mt-3 w-full bg-transparent text-[19px] text-void outline-none md:text-[21px]'

/* One ruled cell of the form grid: label on top, field below. The cell you are in turns paler. */
function Cell({ label, htmlFor, className = '', children }: { label: string; htmlFor?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`group bg-signal p-5 transition-colors duration-300 focus-within:bg-[#f7d76a] md:p-7 ${className}`}>
      <label htmlFor={htmlFor} className="type-meta block font-semibold text-[rgba(3,7,13,0.65)] transition-colors duration-300 group-focus-within:text-void">
        {label}
      </label>
      {children}
    </div>
  )
}

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [state, setState] = useState<FormState>('idle')
  const [website, setWebsite] = useState('') // honeypot: hidden from people, bots fill it in

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('loading')
    try {
      const res = await fetch('/api/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          name,
          email,
          message,
          website,
          subject: `${topic && topic !== 'Something else' ? topic : 'New project'} inquiry from ${name}`,
        }),
      })
      if (!res.ok) throw new Error('Failed')
      setState('success')
      setName(''); setEmail(''); setTopic(null); setMessage('')
    } catch {
      setState('error')
    }
  }

  return (
    <section id="contact" className="bg-signal py-24 text-void md:py-36">
      <div className="container-wide">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <RevealLines className="type-wide text-[clamp(1.9rem,6.4vw,6.6rem)]" lines={['Got a project?', 'Write to me.']} />
          <FadeUp delay={0.1} className="lg:pb-3 lg:text-right">
            <a href={`mailto:${EMAIL}`} className="group inline-flex items-center gap-2 text-[clamp(1.1rem,1.7vw,1.4rem)] font-semibold">
              <span className="link-line">{EMAIL}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <p className="mt-2 text-[16px] text-[rgba(3,7,13,0.7)]">I usually reply within a day.</p>
          </FadeUp>
        </div>

        <FadeUp delay={0.15} className="mt-14 md:mt-20">
          <AnimatePresence mode="wait">
            {state === 'success' ? (
              <motion.div
                key="ok"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
                className="border-2 border-void p-8 md:p-14"
              >
                <p className="type-wide text-[clamp(1.8rem,3.6vw,3.2rem)]">Message received.</p>
                <p className="mt-4 text-[17px] text-[rgba(3,7,13,0.75)]">Thanks for writing. I&apos;ll reply to the address you gave me.</p>
                <button onClick={() => setState('idle')} className="link-line mt-8 text-[15px] font-semibold">
                  Write another message
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={handleSubmit} exit={{ opacity: 0 }} className="relative border-2 border-void">
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </label>
                </div>

                {/* 1px gaps over a dark background draw the rules between the cells */}
                <div className="grid grid-cols-1 gap-px bg-void md:grid-cols-2">
                  <Cell label="Name" htmlFor="c-name">
                    <input id="c-name" name="name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                  </Cell>
                  <Cell label="Email" htmlFor="c-email">
                    <input id="c-email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                  </Cell>

                  <fieldset className="bg-signal p-5 md:col-span-2 md:p-7">
                    <legend className="sr-only">What do you need?</legend>
                    <p aria-hidden className="type-meta font-semibold text-[rgba(3,7,13,0.65)]">What do you need?</p>
                    <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
                      {TOPICS.map((t) => {
                        const on = topic === t
                        return (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setTopic(on ? null : t)}
                            className="flex items-center gap-2.5 text-[16px] font-medium"
                          >
                            <span className={`flex h-4 w-4 items-center justify-center border-2 border-void transition-colors duration-300 ${on ? 'bg-void' : ''}`}>
                              {on && (
                                <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-signal" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                                  <path d="M2.5 6.2 5 8.5 9.5 3.5" />
                                </svg>
                              )}
                            </span>
                            {t}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>

                  <Cell label="Message" htmlFor="c-message" className="md:col-span-2">
                    <textarea
                      id="c-message"
                      name="message"
                      required
                      rows={5}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className={`${inputCls} resize-none leading-relaxed`}
                    />
                  </Cell>

                  {state === 'error' && (
                    <p role="alert" className="bg-signal px-5 py-4 text-[15px] font-semibold text-[#8a1c12] md:col-span-2 md:px-7">
                      Something went wrong. Please try again or email me at {EMAIL}.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={state === 'loading'}
                    className="group flex items-center justify-between bg-void px-5 py-6 text-left text-ink transition-colors duration-300 hover:bg-[#151a22] disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2 md:px-7 md:py-7"
                  >
                    <span className="type-wide text-[clamp(1.3rem,2.4vw,2rem)]">{state === 'loading' ? 'Sending…' : 'Send message'}</span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-signal text-void transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1">
                      <svg className="h-5 w-5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M3 8h10M9 4l4 4-4 4" />
                      </svg>
                    </span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </FadeUp>
      </div>
    </section>
  )
}
