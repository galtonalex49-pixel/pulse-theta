import { NextResponse } from 'next/server'
import { createTicketMasterTransferEmail, createTransferEmail } from '@/lib/transfer-email'

export const runtime = 'nodejs'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const cooldownMs = 10_000
const sendCooldowns = new Map<string, number>()

const SAMPLE_EVENT = {
  name: 'Deftones - North American Tour 2025',
  date: 'Wed, Mar 12 @ 7:00 PM',
  venue: 'Moody Center ATX, Austin, TX',
  seats: 'Section 205, Row H, Seat 10',
  url: 'https://www.ticketmaster.com',
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  let originMatches = false
  try {
    originMatches = Boolean(origin) && new URL(origin as string).origin === new URL(request.url).origin
  } catch {
    originMatches = false
  }
  if (!originMatches) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null) as { template?: unknown } | null
  if (!body || (body.template !== 'a' && body.template !== 'b')) {
    return NextResponse.json({ error: 'Choose a valid email template.' }, { status: 400 })
  }

  const recipientEmail = process.env.TRANSFER_TEST_EMAIL?.trim().toLowerCase()
  if (!recipientEmail || !emailPattern.test(recipientEmail)) {
    return NextResponse.json({ error: 'Set a valid TRANSFER_TEST_EMAIL to enable live test sends.' }, { status: 503 })
  }

  const apiKey = process.env.OQUMAIL_API_KEY?.trim()
  if (!apiKey) {
    return NextResponse.json({ error: 'OquMail is not configured.' }, { status: 503 })
  }

  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const clientKey = `${forwardedFor || 'unknown'}:${body.template}`
  const now = Date.now()
  for (const [key, expiresAt] of sendCooldowns) {
    if (expiresAt <= now) sendCooldowns.delete(key)
  }
  const nextAllowedAt = sendCooldowns.get(clientKey) ?? 0
  if (nextAllowedAt > now) {
    return NextResponse.json({ error: 'Please wait a few seconds before sending another test.' }, { status: 429 })
  }
  sendCooldowns.set(clientKey, now + cooldownMs)

  const html = body.template === 'a'
    ? createTransferEmail({
        senderName: 'Alex Morgan',
        recipientName: 'Jordan Lee',
        eventName: SAMPLE_EVENT.name,
        eventDate: SAMPLE_EVENT.date,
        venue: SAMPLE_EVENT.venue,
        seats: SAMPLE_EVENT.seats,
        eventUrl: SAMPLE_EVENT.url,
        bannerImage: '',
        ticketQuantity: 1,
        note: 'Looking forward to the show!',
      })
    : createTicketMasterTransferEmail({
        senderName: 'Alex Morgan',
        eventName: SAMPLE_EVENT.name,
        note: 'Looking forward to the show!',
        dateLine: SAMPLE_EVENT.date,
        venueLine: SAMPLE_EVENT.venue,
        seatLines: [SAMPLE_EVENT.seats],
        eventUrl: SAMPLE_EVENT.url,
        bannerImage: '',
      })

  try {
    const response = await fetch('https://api.oqumail.com/api/v1/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: [recipientEmail],
        fromName: 'Tıcketmaster',
        subject: `Live test email — Template ${body.template.toUpperCase()}`,
        html,
      }),
      signal: AbortSignal.timeout(10_000),
    })

    if (!response.ok) {
      console.error('[v0] OquMail test email failed:', response.status)
      return NextResponse.json({ error: 'The test email could not be sent.' }, { status: 502 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[v0] OquMail test email request failed:', error instanceof Error ? error.message : 'Unknown network error')
    return NextResponse.json({ error: 'The test email could not be sent.' }, { status: 502 })
  }
}
