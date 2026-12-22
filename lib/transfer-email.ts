const PENDING_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pending_icon-pqTUKZyoXYe8lflGZ9hF3Y20RhILPl.png'
const ACCEPTED_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/accepted_icon-5MwtZoegNrVz96yFSPEWptBPfAz67L.png'
const COMPLETE_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/complete_icon-Lm6tVxRsNvyntxQ5bcfeHIHSzGZeVe.png'
const DATE_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/icon_4_transparent-NsTtDvzZ2164RGRPz5e9lvnsFxeim9.png'
const SECTION_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/icon_5_transparent-CvuffgouCC3EPsaj4tcYUYK5c8genu.png'

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character)
}

export function formatTransferDateTime(dateTime: string) {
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

const TM_RECEIVED_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Meta_AI_received_icon_1600_20261204_115620-Jv6qPEWdwIHjx39Es7SNhWADLG21ZQ.png'
const TM_ACCEPTED_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Meta_AI_accepted_icon_1600_20261204_115627-bGKCqqyiq4HyHbeQ7jqlyGIzGmbsE2.png'
const TM_COMPLETE_ICON = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Meta_AI_complete_icon_1600_20261204_115637-RdhbYrxtt8c0EAVFssMHO46EIYrnBf.png'

const TM_LOGO_URL = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1796596741002-3SjfmXEfwTSqaPGqWjyrsTGlumWjaW.jpg'

const TICKETMASTER_FOOTER = `
          <tr><td style="overflow:hidden;background:#004CE0;padding:14px 0;color:#FFFFFF;white-space:nowrap">
            <p style="margin:0;text-align:center;font-size:13px;line-height:1.4;font-weight:700;letter-spacing:2px;color:#FFFFFF">TICKETMASTER&nbsp;&nbsp; · &nbsp;&nbsp;TICKETMASTER&nbsp;&nbsp; · &nbsp;&nbsp;TICKETMASTER&nbsp;&nbsp; · &nbsp;&nbsp;TICKETMASTER&nbsp;&nbsp; · &nbsp;&nbsp;TICKETMASTER</p>
          </td></tr>
          <tr><td style="background:#004CE0;padding:36px 6.5% 24px;color:#FFFFFF;text-align:left">
            <p style="margin:0 0 32px;font-size:20px;line-height:1.4;font-weight:700;color:#FFFFFF">LET&#39;S CONNECT</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:360px;table-layout:fixed;margin:0 0 48px"><tr>
              <td width="16.66%" align="left" style="width:16.66%;padding:0"><a href="https://www.facebook.com/ticketmaster" aria-label="Facebook" style="display:block;width:32px;height:32px;overflow:hidden;line-height:0"><img src="https://cdn.simpleicons.org/facebook/FFFFFF" width="32" height="32" alt="Facebook" style="display:block;width:32px;height:32px" /></a></td>
              <td width="16.66%" align="left" style="width:16.66%;padding:0"><a href="https://x.com/ticketmaster" aria-label="X" style="display:block;width:32px;height:32px;overflow:hidden;line-height:0"><img src="https://cdn.simpleicons.org/x/FFFFFF" width="32" height="32" alt="X" style="display:block;width:32px;height:32px" /></a></td>
              <td width="16.66%" align="left" style="width:16.66%;padding:0"><a href="https://blog.ticketmaster.com" aria-label="Ticketmaster Blog" style="display:block;width:32px;height:32px;overflow:hidden;line-height:0"><span style="display:block;width:32px;height:32px;border-radius:3px;background:#FFFFFF;color:#004CE0;text-align:center;font-size:9px;line-height:32px;font-weight:700">BLOG</span></a></td>
              <td width="16.66%" align="left" style="width:16.66%;padding:0"><a href="https://www.youtube.com/@ticketmaster" aria-label="YouTube" style="display:block;width:32px;height:32px;overflow:hidden;line-height:0"><img src="https://cdn.simpleicons.org/youtube/FFFFFF" width="32" height="32" alt="YouTube" style="display:block;width:32px;height:32px" /></a></td>
              <td width="16.66%" align="left" style="width:16.66%;padding:0"><a href="https://www.instagram.com/ticketmaster" aria-label="Instagram" style="display:block;width:32px;height:32px;overflow:hidden;line-height:0"><img src="https://cdn.simpleicons.org/instagram/FFFFFF" width="32" height="32" alt="Instagram" style="display:block;width:32px;height:32px" /></a></td>
              <td width="16.66%" align="left" style="width:16.66%;padding:0"><a href="https://www.tiktok.com/@ticketmaster" aria-label="TikTok" style="display:block;width:32px;height:32px;overflow:hidden;line-height:0"><img src="https://cdn.simpleicons.org/tiktok/FFFFFF" width="32" height="32" alt="TikTok" style="display:block;width:32px;height:32px" /></a></td>
            </tr></table>
            <p style="margin:0 0 80px;font-size:19px;line-height:1.45;font-weight:700;color:#FFFFFF">NEED HELP? <a href="https://help.ticketmaster.com" style="color:#FFFFFF;text-decoration:underline">Contact our Fan Support Team</a></p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td height="1" bgcolor="#7FA3F2" style="height:1px;line-height:1px;font-size:1px">&nbsp;</td></tr></table>
            <p style="margin:26px 0 56px;font-size:20px;line-height:1.4;font-weight:700;color:#FFFFFF">Ticketmaster</p>
            <p style="margin:0;font-size:19px;line-height:1.5;color:#FFFFFF">&copy; 2026 Ticketmaster. All rights reserved.</p>
          </td></tr>`

export function createTicketMasterTransferEmail({
  senderName,
  eventName,
  dateLine,
  venueLine,
  seatLines,
  note = '',
  eventUrl,
  bannerImage,
}: {
  senderName: string
  eventName: string
  dateLine: string
  venueLine: string
  seatLines: string[]
  note?: string
  eventUrl: string
  bannerImage: string
}) {
  const safeSenderName = escapeHtml(senderName)
  const safeEventName = escapeHtml(eventName)
  const safeDateLine = escapeHtml(dateLine)
  const safeVenueLine = escapeHtml(venueLine)
  const safeNote = escapeHtml(note.trim().slice(0, 500))
  const noteMarkup = safeNote ? `<tr><td style="padding:16px 20px;border-top:1px solid #E2E5EC;background:#FFFFFF"><p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#333333">Note from ${safeSenderName}</p><p style="margin:0;font-size:14px;line-height:1.5;color:#333333;white-space:pre-wrap">${safeNote}</p></td></tr>` : ''
  const safeEventUrl = escapeHtml(eventUrl)
  const safeBannerImage = escapeHtml(bannerImage)
  const seatMarkup = seatLines
    .map((line) => `<p style="margin:0 0 6px;font-size:15px;line-height:1.4;font-weight:700;color:#333333">${escapeHtml(line)}</p>`)
    .join('')
  const heroMarkup = safeBannerImage
    ? `<img src="${safeBannerImage}" alt="${safeEventName} event image" width="552" style="display:block;width:100%;height:auto" />`
    : ''
  const stepIconCell = (src: string, alt: string) =>
    `<td width="80" align="center" style="width:80px;height:32px;vertical-align:middle"><img src="${src}" width="32" height="32" alt="${alt}" style="display:block;width:32px;height:32px;margin:0 auto" /></td>`
  const stepLabelCell = (label: string, active: boolean) =>
    `<td width="80" align="center" style="width:80px;vertical-align:top;padding-top:6px;font-size:12px;line-height:1.2;white-space:nowrap;font-weight:${active ? 700 : 400};color:${active ? '#0252CC' : '#9CA3AF'}">${label}</td>`
  const stepConnector = '<td style="vertical-align:top;padding-top:15px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td height="1" bgcolor="#B8BEC9" style="height:1px;line-height:1px;font-size:1px">&nbsp;</td></tr></table></td>'
  const emptyCell = '<td></td>'

  return `<!doctype html>
<html lang="en">
  <head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
  <body style="margin:0;background:#F5F6F8;color:#333333;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F6F8">
      <tr><td align="center" style="padding:24px 12px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;table-layout:fixed;background:#FFFFFF">
          <tr><td align="center" style="background:#004CE0;padding:0"><img src="${TM_LOGO_URL}" alt="Ticket Maste&#174;r" width="120" height="68" style="display:block;margin:0 auto;width:120px;height:68px" /></td></tr>
          <tr><td style="padding:32px 24px 24px"><p style="margin:0;font-size:24px;line-height:1.3;font-weight:700;text-align:center;color:#333333;overflow-wrap:anywhere">Your Ticket Transfer From ${safeSenderName} Is Ready To Be Accepted!</p></td></tr>
          <tr><td style="padding:0 28px 32px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>
              ${stepIconCell(TM_RECEIVED_ICON, 'Received')}${stepConnector}${stepIconCell(TM_ACCEPTED_ICON, 'Accepted')}${stepConnector}${stepIconCell(TM_COMPLETE_ICON, 'Complete')}
            </tr><tr>
              ${stepLabelCell('Received', true)}${emptyCell}${stepLabelCell('Accepted', false)}${emptyCell}${stepLabelCell('Complete', false)}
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
              ${noteMarkup}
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
          ${TICKETMASTER_FOOTER}
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}

export function createTransferEmail({ senderName, recipientName, note = '', eventName, eventDate, venue, seats, eventUrl, bannerImage, ticketQuantity }: {
  senderName: string
  recipientName: string
  note?: string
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
  const safeNote = escapeHtml(note.trim().slice(0, 500))
  const noteMarkup = safeNote ? `<p style="margin:16px 0 0;padding:14px 16px;border:1px solid #d9dee7;background:#f7f8fb;font-size:11px;line-height:1.7"><strong>Note from ${safeSenderName}</strong><br>${safeNote.replace(/\n/g, '<br>')}</p>` : ''
  const safeTicketQuantity = Math.max(1, ticketQuantity)
  const transferHeading = `${safeSenderName} has transferred you ${safeTicketQuantity} ${safeTicketQuantity === 1 ? 'ticket' : 'tickets'} to ${safeEventName}`
  const bannerMarkup = safeBannerImage
    ? '<img src="' + safeBannerImage + '" alt="' + safeEventName + ' event banner" width="536" style="display:block;width:100%;height:auto;max-height:260px;object-fit:cover" />'
    : '<div style="height:180px;background:#173b72;text-align:center;line-height:180px;color:#fff;font-size:18px;font-weight:700">' + safeEventName + '</div>'

  return `<!doctype html>
<html lang="en">
  <head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
  <body style="margin:0;background:#f3f5f8;color:#182230;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f8">
      <tr><td align="center" style="padding:32px 12px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;table-layout:fixed;background:#ffffff">
          <tr><td style="height:6px;background:#123b78;font-size:0;line-height:0">&nbsp;</td></tr>
          <tr><td align="left" style="padding:22px 32px 18px;background:#ffffff"><img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ticket_eTransfer_final_transparent-SUL0qgI3AAwwj0cYgnJRzKJLfAND4o.png" alt="Ticket eTransfer®" width="320" height="80" style="display:block;width:320px;max-width:100%;height:80px;object-fit:contain;object-position:left center" /></td></tr>
          <tr><td style="padding:12px 32px 8px;text-align:left;font-size:18px;line-height:1.35;font-weight:700;overflow-wrap:anywhere;word-wrap:break-word">${transferHeading}</td></tr>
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
          <tr><td style="padding:0 32px 28px;text-align:left;font-size:11px;line-height:1.7"><p style="margin:0 0 18px">Hi ${safeRecipientName},</p><p style="margin:0">There are ticket(s) waiting to be accepted in your account. Accepting the ticket(s) will allow you to enter the event easily, using your own phone.</p>${noteMarkup}</td></tr>
          <tr><td style="padding:0 48px 28px;text-align:center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;table-layout:fixed;border:1px solid #d9dee7;background:#f7f8fb"><tr><td style="padding:0">${bannerMarkup}<div style="padding:26px"><p style="margin:0 0 12px;font-size:11px;line-height:1.6;font-weight:700;color:#182230;overflow-wrap:anywhere;word-wrap:break-word">${safeEventName}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;text-align:left"><tr><td width="28" valign="top" style="width:28px;padding:0 10px 0 0"><img src="${DATE_ICON}" width="18" height="18" alt="" style="display:block;width:18px;height:18px;object-fit:contain" /></td><td style="color:#667085;font-size:11px;line-height:1.7">${safeEventDate}<br>${safeVenue}</td></tr><tr><td colspan="2" height="14" style="height:14px;line-height:14px;font-size:1px">&nbsp;</td></tr><tr><td width="28" valign="top" style="width:28px;padding:0 10px 0 0"><img src="${SECTION_ICON}" width="18" height="18" alt="" style="display:block;width:18px;height:18px;object-fit:contain" /></td><td style="color:#182230;font-weight:700;font-size:11px;line-height:1.6">${safeSeats}<br><span style="font-weight:400;color:#667085">Transfer Pending</span></td></tr></table><a href="${safeEventUrl}" style="display:block;margin:24px auto 0;max-width:300px;background:#1257d6;color:#fff;text-align:center;text-decoration:none;padding:12px;font-weight:700;font-size:11px;letter-spacing:.3px">ACCEPT TICKETS</a><p style="margin:20px 0 0;color:#667085;font-size:11px;line-height:1.7">By clicking &quot;ACCEPT TICKETS&quot;, you agree to the applicable event terms.</p></div></td></tr></table></td></tr>
          <tr><td style="padding:0 48px 28px;text-align:center;color:#667085;font-size:11px;line-height:1.7">If the tickets were obtained fraudulently by the person transferring them, they may be canceled at any time and removed from your account.<br><br><strong style="color:#182230">This email is NOT your ticket.</strong></td></tr>
          ${TICKETMASTER_FOOTER}
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}
