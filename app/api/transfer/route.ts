import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PENDING_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pending_icon-pqTUKZyoXYe8lflGZ9hF3Y20RhILPl.png'
const ACCEPTED_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/accepted_icon-5MwtZoegNrVz96yFSPEWptBPfAz67L.png'
const COMPLETE_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/complete_icon-Lm6tVxRsNvyntxQ5bcfeHIHSzGZeVe.png'
const DATE_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/icon_5_transparent-CvuffgouCC3EPsaj4tcYUYK5c8genu.png'
const SECTION_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/icon_4_transparent-NsTtDvzZ2164RGRPz5e9lvnsFxeim9.png'

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character)
}


function formatTransferDateTime(dateTime: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(dateTime)
  if (!match) return ''
  const [year, month, day, hour, minute] = match.slice(1).map(Number)
  const weekdayAndDate = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  })
  const displayHour = hour % 12 || 12
  const period = hour >= 12 ? 'PM' : 'AM'
  return `${weekdayAndDate} @ ${displayHour}:${String(minute).padStart(2, '0')} ${period}`
}

const TM_RECEIVED_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" role="img" aria-label="Received"><circle cx="22" cy="22" r="22" fill="#0252CC"/><g transform="rotate(-18 22 22)"><rect x="12" y="11" width="20" height="22" rx="2.5" fill="none" stroke="#FFFFFF" stroke-width="2"/><circle cx="22" cy="11" r="3" fill="#0252CC" stroke="#FFFFFF" stroke-width="2"/></g><path d="M22 16.5v9.5M18.5 22.5l3.5 3.5 3.5-3.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const TM_ACCEPTED_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" role="img" aria-label="Accepted"><circle cx="22" cy="22" r="21" fill="none" stroke="#9CA3AF" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="22" cy="22" r="13" fill="#9CA3AF"/><path d="M15.5 22.5l4.5 4.5 8.5-9" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const TM_COMPLETE_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" role="img" aria-label="Complete"><circle cx="22" cy="22" r="21" fill="none" stroke="#9CA3AF" stroke-width="1.5" stroke-dasharray="3 3"/><rect x="11" y="12" width="13" height="19" rx="2" fill="#FFFFFF" stroke="#9CA3AF" stroke-width="1.8" transform="rotate(-12 17.5 21.5)"/><rect x="20" y="12" width="13" height="19" rx="2" fill="#FFFFFF" stroke="#9CA3AF" stroke-width="1.8" transform="rotate(8 26.5 21.5)"/><path d="M23 19.5h6M23 23.5h6" stroke="#9CA3AF" stroke-width="1.8" stroke-linecap="round"/></svg>`

function createTicketMasterTransferEmail({
  senderName,
  eventName,
  dateLine,
  venueLine,
  seatLines,
  eventUrl,
  bannerImage,
}: {
  senderName: string
  eventName: string
  dateLine: string
  venueLine: string
  seatLines: string[]
  eventUrl: string
  bannerImage: string
}) {
  const safeSenderName = escapeHtml(senderName)
  const safeEventName = escapeHtml(eventName)
  const safeDateLine = escapeHtml(dateLine)
  const safeVenueLine = escapeHtml(venueLine)
  const safeEventUrl = escapeHtml(eventUrl)
  const safeBannerImage = escapeHtml(bannerImage)
  const seatMarkup = seatLines
    .map((line) => `<p style="margin:0 0 6px;font-size:15px;line-height:1.4;font-weight:700;color:#333333">${escapeHtml(line)}</p>`)
    .join('')
  const heroMarkup = safeBannerImage
    ? `<img src="${safeBannerImage}" alt="${safeEventName} event image" width="552" style="display:block;width:100%;height:auto" />`
    : ''
  const connector = '<td style="vertical-align:top;padding-top:22px"><div style="height:1px;background:#C9CED8;font-size:0;line-height:0">&nbsp;</div></td>'
  const step = (icon: string, label: string, active: boolean) =>
    `<td align="center" width="96" style="vertical-align:top;width:96px"><div style="margin:0 auto;width:44px;height:44px;line-height:0">${icon}</div><div style="padding-top:8px;font-size:13px;line-height:1.2;white-space:nowrap;font-weight:${active ? 700 : 400};color:${active ? '#0252CC' : '#9CA3AF'}">${label}</div></td>`

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#F5F6F8;color:#333333;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F6F8;padding:24px 12px">
      <tr><td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF">
          <tr><td align="center" style="background:#0252CC;padding:20px 24px"><svg role="img" aria-label="Ticket Maste&#174;r" width="160" height="20" viewBox="0 0 160 20" style="display:block;margin:0 auto;width:160px;height:20px"><text x="80" y="15" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-style="italic" font-weight="700" fill="#FFFFFF">ticket maste&#174;r</text></svg></td></tr>
          <tr><td style="padding:32px 24px 24px"><p style="margin:0;font-size:24px;line-height:1.3;font-weight:700;text-align:center;color:#333333">Your Ticket Transfer From ${safeSenderName} Is Ready To Be Accepted!</p></td></tr>
          <tr><td style="padding:0 24px 32px">
            <table role="presentation" width="80%" align="center" cellpadding="0" cellspacing="0" style="margin:0 auto"><tr>
              ${step(TM_RECEIVED_ICON, 'Received', true)}
              ${connector}
              ${step(TM_ACCEPTED_ICON, 'Accepted', false)}
              ${connector}
              ${step(TM_COMPLETE_ICON, 'Complete', false)}
            </tr></table>
          </td></tr>
          <tr><td style="padding:0 24px 32px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E2E5EC;background:#F5F6F8;border-radius:8px">
              <tr><td style="padding:20px">
                <p style="margin:0 0 6px;font-size:18px;line-height:1.3;font-weight:700;color:#333333">${safeEventName}</p>
                <p style="margin:0 0 4px;font-size:14px;line-height:1.5;color:#333333">${safeDateLine}</p>
                <p style="margin:0;font-size:14px;line-height:1.5;color:#666666">${safeVenueLine}</p>
              </td></tr>
              <tr><td style="padding:20px;border-top:1px solid #E2E5EC">${seatMarkup}</td></tr>
              <tr><td style="padding:0">${heroMarkup}</td></tr>
              <tr><td style="padding:20px;background:#FFFFFF;border-top:1px solid #E2E5EC">
                <a href="${safeEventUrl}" style="display:block;background:#0252CC;color:#FFFFFF;text-decoration:none;text-align:center;font-weight:700;font-size:15px;letter-spacing:.5px;padding:14px 16px;border-radius:4px">ACCEPT TICKETS</a>
                <p style="margin:16px 0 12px;font-size:12px;line-height:1.5;color:#666666">By clicking &quot;ACCEPT TICKETS&quot;, you agree to our <a href="https://www.ticketmaster.com/legal" style="color:#0252CC;text-decoration:underline">Terms of Use</a> and any applicable ticket back terms.</p>
                <p style="margin:0 0 12px;font-size:12px;line-height:1.5;color:#666666">If the tickets were obtained fraudulently by the person transferring them, they may be canceled at any time, removed from your account and no longer available for use.</p>
                <p style="margin:0;font-size:12px;line-height:1.5;color:#666666">This email is NOT your ticket.</p>
              </td></tr>
            </table>
          </td></tr>
          <tr><td style="padding:0 24px 40px">
            <p style="margin:0 0 10px;font-size:18px;font-weight:700;color:#333333">Transfer Status: Received</p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#333333">You have successfully accepted your ticket transfer from ${safeSenderName} and you&#39;re now on your way to see ${safeEventName}.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}

function createTransferEmail({ senderName, recipientName, eventName, eventDate, venue, seats, eventUrl, bannerImage, ticketQuantity }: {
  senderName: string
  recipientName: string
  eventName: string
  eventDate: string
  venue: string
  seats: string
  eventUrl: string
  bannerImage: string
  ticketQuantity: number
}) {
  const safeSenderName = escapeHtml(senderName)
  const safeRecipientName = escapeHtml(recipientName)
  const safeEventName = escapeHtml(eventName)
  const safeEventDate = escapeHtml(eventDate)
  const safeVenue = escapeHtml(venue)
  const safeSeats = escapeHtml(seats)
  const safeEventUrl = escapeHtml(eventUrl)
  const safeBannerImage = escapeHtml(bannerImage)
  const safeTicketQuantity = Math.max(1, ticketQuantity)
  const transferHeading = `${safeSenderName} has transferred you ${safeTicketQuantity} ${safeTicketQuantity === 1 ? 'ticket' : 'tickets'} to ${safeEventName}`
  const bannerMarkup = safeBannerImage
    ? '<img src="' + safeBannerImage + '" alt="' + safeEventName + ' event banner" width="536" style="display:block;width:100%;height:auto;max-height:260px;object-fit:cover" />'
    : '<div style="height:180px;background:#173b72;text-align:center;line-height:180px;color:#fff;font-size:18px;font-weight:700">' + safeEventName + '</div>'

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f3f5f8;color:#182230;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f8;padding:32px 12px">
      <tr><td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
          <tr><td style="height:6px;background:#123b78;font-size:0;line-height:0">&nbsp;</td></tr>
          <tr><td align="left" style="padding:22px 32px 18px;background:#ffffff"><img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ticket_eTransfer_final_transparent-SUL0qgI3AAwwj0cYgnJRzKJLfAND4o.png" alt="Ticket eTransfer®" width="320" height="80" style="display:block;width:320px;max-width:100%;height:80px;object-fit:contain;object-position:left center" /></td></tr>
          <tr><td style="padding:12px 32px 8px;text-align:left;font-size:18px;line-height:1.35;font-weight:700">${transferHeading}</td></tr>
          <tr><td style="padding:0 32px 24px;text-align:left;font-size:11px;line-height:1.5;color:#344054">${safeEventName}</td></tr>
          <tr><td style="padding:0 32px 28px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
              <td align="center" width="33%"><img src="${PENDING_ICON}" width="42" height="42" alt="Pending" style="display:block;margin:0 auto;object-fit:contain" /><div style="padding-top:4px;font-size:11px;font-weight:700;color:#1769e0">Pending</div></td>
              <td align="center" style="width:8%;color:#b8c1cf;font-size:16px;line-height:42px">- -</td>
              <td align="center" width="33%"><img src="${ACCEPTED_ICON}" width="42" height="42" alt="Accepted" style="display:block;margin:0 auto;object-fit:contain" /><div style="padding-top:4px;font-size:11px;color:#667085">Accepted</div></td>
              <td align="center" style="width:8%;color:#b8c1cf;font-size:16px;line-height:42px">- -</td>
              <td align="center" width="33%"><img src="${COMPLETE_ICON}" width="42" height="42" alt="Complete" style="display:block;margin:0 auto;object-fit:contain" /><div style="padding-top:4px;font-size:11px;color:#667085">Complete</div></td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:0 32px 28px;text-align:left;font-size:11px;line-height:1.7"><p style="margin:0 0 18px">Hi ${safeRecipientName},</p><p style="margin:0">There are ticket(s) waiting to be accepted in your account. Accepting the ticket(s) will allow you to enter the event easily, using your own phone.</p></td></tr>
          <tr><td style="padding:0 48px 28px;text-align:center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #d9dee7;background:#f7f8fb"><tr><td style="padding:0">${bannerMarkup}<div style="padding:26px"><p style="margin:0 0 12px;font-size:11px;line-height:1.6;font-weight:700;color:#182230">${safeEventName}</p><p style="margin:0;text-align:center;color:#667085;font-size:11px;line-height:1.7"><img src="${DATE_ICON}" width="18" height="18" alt="" style="vertical-align:middle;margin-right:6px;object-fit:contain" />${safeEventDate}<br>${safeVenue}</p><p style="margin:18px 0 0;text-align:center;color:#182230;font-weight:700;font-size:11px;line-height:1.6"><img src="${SECTION_ICON}" width="18" height="18" alt="" style="vertical-align:middle;margin-right:6px;object-fit:contain" />${safeSeats}<br><span style="font-weight:400;color:#667085">Transfer Pending</span></p><a href="${safeEventUrl}" style="display:block;margin:24px auto 0;max-width:300px;background:#1257d6;color:#fff;text-align:center;text-decoration:none;padding:12px;font-weight:700;font-size:11px;letter-spacing:.3px">ACCEPT TICKETS</a><p style="margin:20px 0 0;color:#667085;font-size:11px;line-height:1.7">By clicking &quot;ACCEPT TICKETS&quot;, you agree to the applicable event terms.</p></div></td></tr></table></td></tr>
          <tr><td style="padding:0 48px 28px;text-align:center;color:#667085;font-size:11px;line-height:1.7">If the tickets were obtained fraudulently by the person transferring them, they may be canceled at any time and removed from your account.<br><br><strong style="color:#182230">This email is NOT your ticket.</strong></td></tr>
          <tr><td align="center" style="background:#202832;color:#fff;padding:48px 24px 42px;font-size:11px;line-height:1.7;text-align:center"><div style="font-size:15px;line-height:2.2;font-weight:700;margin-bottom:42px">Ticket eTransfer® &nbsp; | &nbsp; About &nbsp; | &nbsp; Terms of Use<br>Privacy</div><div style="font-size:15px;line-height:1.5;color:#5e9bff;text-decoration:underline;margin-bottom:22px">707 Virginia Street East, Suite 170, Charleston, WV 25301</div><div style="font-size:15px;line-height:1.5">© 2026 Ticket eTransfer®. All rights reserved.</div></td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { ticketId?: unknown; ownerEmail?: unknown; recipientEmail?: unknown; email?: unknown; senderName?: unknown; recipientName?: unknown; eventName?: unknown; eventDate?: unknown; venue?: unknown; seats?: unknown; ticketDetails?: { seats?: Array<{ section?: string; row?: string; seat?: string }> }; bannerImage?: unknown; eventUrl?: unknown; ticketQuantity?: unknown; transferTemplate?: unknown; dateTime?: unknown; venueLine?: unknown; ticketFormat?: unknown; badgeText?: unknown }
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

    if (!emailPattern.test(recipientEmail)) {
      return NextResponse.json({ error: 'A valid recipientEmail or email is required.' }, { status: 400 })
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
          fromName: 'Ticket Maste®r',
          subject: `You received tickets from ${senderName}`,
          html: createTicketMasterTransferEmail({
            senderName,
            eventName,
            dateLine: typeof body.dateTime === 'string' && formatTransferDateTime(body.dateTime) ? formatTransferDateTime(body.dateTime) : eventDate,
            venueLine: typeof body.venueLine === 'string' && body.venueLine.trim() ? body.venueLine.trim() : venue,
            seatLines,
            eventUrl,
            bannerImage,
          }),
        }
      : {
          fromName: 'Ticket eTransfer®',
          subject: `You received tickets from ${senderName}`,
          html: createTransferEmail({ senderName, recipientName, eventName, eventDate, venue, seats, eventUrl, bannerImage, ticketQuantity }),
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
