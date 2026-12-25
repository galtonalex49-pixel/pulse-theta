import { NextResponse } from 'next/server'
import { createTicketMasterTransferEmail, createTransferEmail, formatTransferDateTime } from '@/lib/transfer-email'

export const runtime = 'nodejs'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const body = await request.json() as { ticketId?: unknown; ownerEmail?: unknown; recipientEmail?: unknown; email?: unknown; senderName?: unknown; recipientName?: unknown; note?: unknown; eventName?: unknown; eventDate?: unknown; venue?: unknown; seats?: unknown; ticketDetails?: { seats?: Array<{ section?: string; row?: string; seat?: string }> }; bannerImage?: unknown; eventUrl?: unknown; ticketQuantity?: unknown; transferTemplate?: unknown; dateTime?: unknown; venueLine?: unknown; ticketFormat?: unknown; badgeText?: unknown }
    const recipientEmail = typeof body.recipientEmail === 'string'
      ? body.recipientEmail.trim()
      : typeof body.email === 'string'
        ? body.email.trim()
        : ''
    const senderName = typeof body.senderName === 'string' && body.senderName.trim()
      ? body.senderName.trim()
      : 'Account Holder'
    const recipientName = typeof body.recipientName === 'string' && body.recipientName.trim() ? body.recipientName.trim() : 'Ticket Recipient'
    const eventName = typeof body.eventName === 'string' && body.eventName.trim() ? body.eventName.trim() : 'Selected Event'
    const eventDate = typeof body.eventDate === 'string' && body.eventDate.trim() ? body.eventDate.trim() : 'Event date and time to be confirmed'
    const venue = typeof body.venue === 'string' && body.venue.trim() ? body.venue.trim() : 'Venue to be confirmed'
    const seats = typeof body.seats === 'string' && body.seats.trim() ? body.seats.trim() : body.ticketDetails?.seats?.map((seat) => `Section ${seat.section ?? '—'}, Row ${seat.row ?? '—'}, Seat ${seat.seat ?? '—'}`).join('; ') || 'Seat details to be confirmed'
    const ticketQuantity = body.ticketDetails?.seats?.length ?? (typeof body.ticketQuantity === 'number' && Number.isFinite(body.ticketQuantity) ? Math.max(1, Math.floor(body.ticketQuantity)) : 1)
    const eventUrl = typeof body.eventUrl === 'string' && /^https?:\/\//i.test(body.eventUrl.trim()) ? body.eventUrl.trim() : ''
    const note = typeof body.note === 'string' ? body.note.trim() : ''

    if (!emailPattern.test(recipientEmail)) {
      return NextResponse.json({ error: 'A valid recipientEmail or email is required.' }, { status: 400 })
    }
    if (note.length < 1 || note.length > 500) {
      return NextResponse.json({ error: 'A note of 1 to 500 characters is required.' }, { status: 400 })
    }

    const oqumailApiKey = process.env.OQUMAIL_API_KEY?.trim()
    if (!oqumailApiKey) {
      return NextResponse.json({ error: 'OquMail is not configured.' }, { status: 503 })
    }

    const bannerImage = typeof body.bannerImage === 'string' && /^https?:\/\//i.test(body.bannerImage.trim()) ? body.bannerImage.trim() : ''
    const isGeneralAdmission = body.ticketFormat === 'general_admission'
    const badgeText = typeof body.badgeText === 'string' && body.badgeText.trim() ? body.badgeText.trim() : 'General Admission'
    const seatLines = body.ticketDetails?.seats?.map((seat) => isGeneralAdmission
      ? `Section ${seat.section ?? '—'}, ${badgeText}`
      : `Section ${seat.section ?? '—'}, Row ${seat.row ?? '—'}, Seat ${seat.seat ?? '—'}`) ?? []
    const transferEmail = body.transferTemplate === 'b'
      ? {
          fromName: 'Tıcketmaster',
          subject: `You received tickets from ${senderName}`,
          html: createTicketMasterTransferEmail({
            senderName,
            eventName,
            note,
            dateLine: typeof body.dateTime === 'string' && formatTransferDateTime(body.dateTime) ? formatTransferDateTime(body.dateTime) : eventDate,
            venueLine: typeof body.venueLine === 'string' && body.venueLine.trim() ? body.venueLine.trim() : venue,
            seatLines,
            eventUrl,
            bannerImage,
          }),
        }
      : {
          fromName: 'Tıcketmaster',
          subject: `You received tickets from ${senderName}`,
          html: createTransferEmail({ senderName, recipientName, note, eventName, eventDate, venue, seats, eventUrl, bannerImage, ticketQuantity }),
        }

    let response: Response
    try {
      response = await fetch('https://api.oqumail.com/api/v1/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${oqumailApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: [recipientEmail],
          fromName: transferEmail.fromName,
          subject: transferEmail.subject,
          html: transferEmail.html,
        }),
        signal: AbortSignal.timeout(10_000),
      })
    } catch (error) {
      console.error('[v0] OquMail transfer email request failed:', error instanceof Error ? error.message : 'Unknown network error')
      return NextResponse.json({ error: 'Email could not be sent.' }, { status: 502 })
    }

    if (!response.ok) {
      console.error('[v0] OquMail transfer email failed:', response.status)
      return NextResponse.json({ error: 'Email could not be sent.' }, { status: 502 })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Invalid transfer request.' }, { status: 400 })
  }
}
