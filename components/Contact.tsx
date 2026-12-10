'use client'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EMAIL, SOCIALS } from '@/lib/data'
import { ArrowUpRight, EASE_OUT, FadeUp, SectionTitle } from './fx/primitives'

type FormState = 'idle' | 'loading' | 'success' | 'error'

const TOPICS = ['Website', 'E-shop', 'Mobile app', 'Booking system', 'Brand & design', 'Something else']

const fieldCls =
  'mt-2 w-full rounded-xl border border-[var(--line)] bg-[rgba(236,239,242,0.03)] px-4 py-3.5 text-[16px] text-ink outline-none transition-[border-color,box-shadow,background-color] duration-300 [&:not(:focus)]:hover:border-[var(--line-bright)] focus:border-[rgba(127,216,236,0.6)] focus:bg-[rgba(127,216,236,0.04)] focus:shadow-[0_0_0_4px_rgba(127,216,236,0.08)]'

function Label({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-[14px] font-medium text-mist">
      {children}
    </label>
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
      <div className="container-wide grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionTitle lines={['Have a project', 'in mind?']} />
          <FadeUp delay={0.1}>
            <p className="mt-8 max-w-[34ch] text-mist">
              Tell me a little about it and I&apos;ll get back to you, usually within a day.
            </p>
            <a href={`mailto:${EMAIL}`} className="group mt-6 inline-flex items-center gap-2 text-[clamp(1.05rem,1.6vw,1.3rem)] text-ink">
              <span className="link-line">{EMAIL}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-mist">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="link-line transition-colors hover:text-ink">
                  {s.label}
                </a>
              ))}
            </div>
          </FadeUp>
        </div>

        <FadeUp delay={0.15} className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-[var(--line)] bg-abyss p-6 sm:p-8 md:p-10">
            <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-sonar to-transparent opacity-50" />

            <AnimatePresence mode="wait">
              {state === 'success' ? (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE_OUT }}
                  className="flex min-h-[420px] flex-col items-start justify-center"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-sonar text-sonar shadow-[0_0_24px_rgba(127,216,236,0.3)]">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12l5 5L20 7" /></svg>
                  </div>
                  <p className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink">Message sent.</p>
                  <p className="mt-2 text-mist">Thanks for reaching out. I&apos;ll reply soon.</p>
                  <button onClick={() => setState('idle')} className="link-line mt-8 text-[15px] text-mist hover:text-ink">
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit} exit={{ opacity: 0 }} className="flex flex-col gap-6">
                  <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label>
                      Website
                      <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="c-name">Name</Label>
                      <input id="c-name" name="name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={fieldCls} />
                    </div>
                    <div>
                      <Label htmlFor="c-email">Email</Label>
                      <input id="c-email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldCls} />
                    </div>
                  </div>

                  <fieldset>
                    <legend className="text-[14px] font-medium text-mist">
                      What do you need? <span className="font-normal text-fog">(optional)</span>
                    </legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {TOPICS.map((t) => {
                        const on = topic === t
                        return (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setTopic(on ? null : t)}
                            className={`rounded-full border px-4 py-2 text-[14.5px] transition-all duration-300 active:scale-[0.97] ${
                              on
                                ? 'border-sonar bg-[rgba(127,216,236,0.12)] text-ink'
                                : 'border-[var(--line)] text-mist hover:border-[var(--line-bright)] hover:text-ink'
                            }`}
                          >
                            {t}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>

                  <div>
                    <Label htmlFor="c-message">Message</Label>
                    <textarea
                      id="c-message"
                      name="message"
                      required
                      rows={6}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className={`${fieldCls} resize-none leading-relaxed`}
                    />
                  </div>

                  {state === 'error' && (
                    <p role="alert" className="rounded-xl border border-[rgba(229,72,77,0.35)] bg-[rgba(229,72,77,0.08)] px-4 py-3 text-[15px] text-red-300">
                      Something went wrong. Please try again or email me at {EMAIL}.
                    </p>
                  )}

                  <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <p className="text-[14px] text-fog">Your details are only used to reply to you.</p>
                    <button
                      type="submit"
                      disabled={state === 'loading'}
                      className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-7 py-3.5 text-[15.5px] font-medium text-void transition-[box-shadow,transform] duration-500 hover:shadow-[0_0_30px_rgba(127,216,236,0.45)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {state === 'loading' ? 'Sending…' : 'Send message'}
                      {state !== 'loading' && (
                        <svg className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
