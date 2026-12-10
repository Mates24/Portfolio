import { Resend } from 'resend'
import { NextResponse } from 'next/server'

const TO_EMAIL = 'matejcikmathias@gmail.com'
const FROM_EMAIL = 'Portfolio Contact <onboarding@resend.dev>'

const MAX_NAME = 100
const MAX_EMAIL = 200
const MAX_SUBJECT = 200
const MAX_MESSAGE = 5000

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(req: Request) {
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
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const name = asTrimmedString(body.name)
  const email = asTrimmedString(body.email)
  const subject = asTrimmedString(body.subject)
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
      subject: `[Portfolio] ${subject.replace(/[\r\n]+/g, ' ')}`,
      text:    `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px;background:#03060f;color:#e2eaf4;border-radius:12px;">
          <p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#3d5a7a;margin-bottom:24px;">New message from portfolio</p>
          <h2 style="font-size:20px;font-weight:700;margin-bottom:4px;color:#e2eaf4;">${safeSubject}</h2>
          <p style="font-size:13px;color:#38bdf8;margin-bottom:24px;">${safeName} &lt;${safeEmail}&gt;</p>
          <div style="border-top:1px solid rgba(99,179,237,0.12);padding-top:20px;">
            <p style="font-size:14px;line-height:1.75;color:#7a9bbf;">${safeMessage}</p>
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
