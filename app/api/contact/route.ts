import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { EMAIL } from '@/lib/data'

/*
 * Environment
 *   RESEND_API_KEY      required, secret (set in .env.local and in Vercel → Settings → Environment Variables)
 *   CONTACT_TO_EMAIL    optional, where messages are delivered (defaults to the public address in lib/data.ts)
 *   CONTACT_FROM_EMAIL  optional, sender shown in the inbox; must be on a domain verified in Resend.
 *                       The default onboarding@resend.dev only delivers to the Resend account owner's own address.
 */
const TO_EMAIL = process.env.CONTACT_TO_EMAIL || EMAIL
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'

const MAX_NAME = 100
const MAX_EMAIL = 200
const MAX_SUBJECT = 200
const MAX_MESSAGE = 5000

const MAX_BODY_BYTES = 16_000

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/

/*
 * Rate limit: at most 5 messages per IP every 10 minutes. Kept in memory, so each
 * serverless instance counts on its own; it stops scripted floods, not a determined
 * attacker. For a hard limit add a Vercel Firewall rule on /api/contact.
 */
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key)
  }
  return recent.length > MAX_PER_WINDOW
}

/* Only accept posts made from this site's own pages. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/* Strings only, without control characters (newlines and tabs are kept). */
function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : ''
}

/* Single-line fields must not carry line breaks (they end up in email headers). */
function oneLine(value: string): string {
  return value.replace(/[\r\n\u2028\u2029]+/g, ' ')
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 })
  }
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return NextResponse.json({ error: 'Unsupported content type.' }, { status: 415 })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many messages. Please try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': '600' } }
    )
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY is not set')
    return NextResponse.json(
      { error: 'Email service is not configured.' },
      { status: 500 }
    )
  }

  let body: Record<string, unknown>
  try {
    const raw = await req.text()
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Message is too long.' }, { status: 413 })
    }
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
    body = parsed as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  // Honeypot: a hidden field people never fill in. Report success so bots move on.
  if (asTrimmedString(body.website)) {
    return NextResponse.json({ success: true })
  }

  const name = oneLine(asTrimmedString(body.name))
  const email = asTrimmedString(body.email)
  const subject = oneLine(asTrimmedString(body.subject))
  const message = asTrimmedString(body.message)

  if (!name || !email || !subject || !message) {
    return NextResponse.json(
      { error: 'All fields are required.' },
      { status: 400 }
    )
  }

  if (
    name.length > MAX_NAME ||
    email.length > MAX_EMAIL ||
    subject.length > MAX_SUBJECT ||
    message.length > MAX_MESSAGE
  ) {
    return NextResponse.json(
      { error: 'One or more fields are too long.' },
      { status: 400 }
    )
  }

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400 }
    )
  }

  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeSubject = escapeHtml(subject)
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>')

  try {
    const resend = new Resend(apiKey)

    const { error } = await resend.emails.send({
      from:    FROM_EMAIL,
      to:      TO_EMAIL,
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      text:    `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px;background:#03070d;color:#eceff2;border-radius:12px;">
          <p style="font-size:12px;color:#8c97a5;margin:0 0 24px;">New message from your portfolio</p>
          <h2 style="font-size:20px;font-weight:700;margin:0 0 4px;color:#eceff2;">${safeSubject}</h2>
          <p style="font-size:13px;color:#f2c230;margin:0 0 24px;">${safeName} &lt;${safeEmail}&gt;</p>
          <div style="border-top:1px solid rgba(236,239,242,0.12);padding-top:20px;">
            <p style="font-size:14px;line-height:1.75;color:#c9d1da;margin:0;">${safeMessage}</p>
          </div>
        </div>
      `,
    })

    if (error) {
      console.error('[contact] Resend error', error)
      return NextResponse.json(
        { error: 'Failed to send message.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[contact]', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
