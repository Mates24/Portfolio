'use client'
import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EMAIL } from '@/lib/data'
import { ArrowUpRight, EASE_OUT, FadeUp, SectionTitle } from './fx/primitives'

type FormState = 'idle' | 'loading' | 'success' | 'error'

const TOPICS = ['Website', 'E-shop', 'Mobile app', 'Booking system', 'Brand and design', 'Something else']

const inputCls = 'mt-3 w-full bg-transparent text-[19px] text-ink outline-none md:text-[21px]'

/* One ruled cell of the form grid: label on top, field below. The cell you are in lights up. */
function Cell({ label, htmlFor, className = '', children }: { label: string; htmlFor?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`group bg-void p-5 transition-colors duration-300 focus-within:bg-[#0a1019] md:p-7 ${className}`}>
      <label htmlFor={htmlFor} className="block text-[14px] text-mist transition-colors duration-300 group-focus-within:text-signal">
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
    <section id="contact" className="py-24 md:py-36">
      <div className="container-wide">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionTitle lines={['Write to me']} />
          <FadeUp delay={0.1} className="md:text-right">
            <a href={`mailto:${EMAIL}`} className="group inline-flex items-center gap-2 text-[clamp(1.05rem,1.6vw,1.3rem)] text-ink">
              <span className="link-line">{EMAIL}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <p className="mt-2 text-[15px] text-mist">I usually reply within a day.</p>
          </FadeUp>
        </div>

        <FadeUp delay={0.15} className="mt-12 md:mt-16">
          <AnimatePresence mode="wait">
            {state === 'success' ? (
              <motion.div
                key="ok"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
                className="rounded-2xl border border-[var(--line-bright)] p-8 md:p-14"
              >
                <p className="font-display text-[clamp(1.8rem,3.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
                  Thanks, your message is on its way.
                </p>
                <p className="mt-4 text-mist">I&apos;ll reply to the address you gave me.</p>
                <button onClick={() => setState('idle')} className="link-line mt-8 text-[15px] text-mist hover:text-ink">
                  Write another message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                exit={{ opacity: 0 }}
                className="relative overflow-hidden rounded-2xl border border-[var(--line-bright)]"
              >
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </label>
                </div>

                {/* 1px gaps over a lighter background draw the rules between the cells */}
                <div className="grid grid-cols-1 gap-px bg-[var(--line-bright)] md:grid-cols-2">
                  <Cell label="Name" htmlFor="c-name">
                    <input id="c-name" name="name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                  </Cell>
                  <Cell label="Email" htmlFor="c-email">
                    <input id="c-email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                  </Cell>

                  <fieldset className="bg-void p-5 md:col-span-2 md:p-7">
                    <legend className="sr-only">What do you need?</legend>
                    <p aria-hidden className="text-[14px] text-mist">What do you need?</p>
                    <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
                      {TOPICS.map((t) => {
                        const on = topic === t
                        return (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setTopic(on ? null : t)}
                            className={`flex items-center gap-2.5 text-[16px] transition-colors duration-300 ${on ? 'text-ink' : 'text-mist hover:text-ink'}`}
                          >
                            <span className={`flex h-3.5 w-3.5 items-center justify-center border transition-colors duration-300 ${on ? 'border-signal bg-signal' : 'border-[rgba(236,239,242,0.4)]'}`}>
                              {on && (
                                <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-void" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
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
                    <p role="alert" className="bg-void px-5 py-4 text-[15px] text-red-300 md:col-span-2 md:px-7">
                      Something went wrong. Please try again or email me at {EMAIL}.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={state === 'loading'}
                    className="group flex items-center justify-between bg-ink px-5 py-5 text-left text-[17px] font-medium text-void transition-colors duration-300 hover:bg-signal disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2 md:px-7 md:py-6"
                  >
                    {state === 'loading' ? 'Sending…' : 'Send message'}
                    <svg className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-1" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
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
