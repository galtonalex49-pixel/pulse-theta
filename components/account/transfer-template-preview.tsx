import { createTicketMasterTransferEmail, createTransferEmail } from '@/lib/transfer-email'
import type { TransferTemplate } from '@/lib/types'

const SAMPLE_EVENT_NAME = 'Deftones - North American Tour 2025'
const SAMPLE_DATE_LINE = 'Wed, Mar 12 @ 7:00 PM'
const SAMPLE_VENUE_LINE = 'Moody Center ATX, Austin, TX'
const SAMPLE_SEAT_LINE = 'Section 205, Row H, Seat 10'
const SAMPLE_EVENT_URL = 'https://www.ticketmaster.com'

const SAMPLE_EMAIL_HTML: Record<TransferTemplate, string> = {
  a: createTransferEmail({
    senderName: 'Alex Morgan',
    recipientName: 'Jordan Lee',
    eventName: SAMPLE_EVENT_NAME,
    eventDate: SAMPLE_DATE_LINE,
    venue: SAMPLE_VENUE_LINE,
    seats: SAMPLE_SEAT_LINE,
    eventUrl: SAMPLE_EVENT_URL,
    bannerImage: '',
    ticketQuantity: 1,
    note: 'Looking forward to the show!',
  }),
  b: createTicketMasterTransferEmail({
    senderName: 'Alex Morgan',
    eventName: SAMPLE_EVENT_NAME,
    note: 'Looking forward to the show!',
    dateLine: SAMPLE_DATE_LINE,
    venueLine: SAMPLE_VENUE_LINE,
    seatLines: [SAMPLE_SEAT_LINE],
    eventUrl: SAMPLE_EVENT_URL,
    bannerImage: '',
  }),
}

export function TransferTemplatePreview({ template, label }: { template: TransferTemplate; label: string }) {
  return (
    <div className="flex justify-center bg-[#e9ebf0] p-3">
      <iframe
        title={`${label} mobile preview`}
        srcDoc={SAMPLE_EMAIL_HTML[template]}
        sandbox=""
        loading="lazy"
        className="h-[640px] w-[375px] max-w-full border-0 bg-[#F5F6F8] shadow-sm"
      />
    </div>
  )
}
