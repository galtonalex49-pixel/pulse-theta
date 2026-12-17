import { dateBadge } from '@/lib/format'
import { getCurrencyPrefix } from '@/lib/currency'
import { getTicketVenueLabel } from '@/lib/event-display'
import { useApp } from '@/lib/store'
import type { Ticket } from '@/lib/types'
import { DualTicketIcon } from '../icons'
import { useTranslation } from '@/lib/use-translation'
import { Pencil, RefreshCw, Trash2 } from 'lucide-react'

interface EventCardProps {
  ticket: Ticket
  onView?: () => void
  compact?: boolean
  past?: boolean
}

export function EventCard({ ticket, onView, compact = false, past = false }: EventCardProps) {
  const { locale, t } = useTranslation()
  const { openListingPrice, updateTicket } = useApp()
  const count = ticket.seats.length
  const listedPrice = ticket.listingPrice ?? ticket.ticketPrice ?? 360

  return (
    <article className={`bg-[#111] ${past ? 'grayscale' : ''}`}>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ticket.posterUrl}
          alt={`${ticket.artist} poster`}
          className="aspect-[16/9] w-full object-cover object-top"
        />
        <span className="absolute bottom-0 left-0 max-w-[92%] truncate rounded-tr-xl bg-[#111] px-3 pb-2 pt-2.5 text-sm font-extrabold uppercase tracking-wide">
          {dateBadge(ticket.dateTime, locale)}
        </span>
      </div>
      <div className="px-4 pb-3 pt-3">
        <h2 className="type-event-title line-clamp-2 break-words text-[22px] font-extrabold uppercase leading-[1.2]">
          {ticket.artist}
        </h2>
        <div className="my-3 h-px w-full shrink-0 bg-[#37373b]" />
        {ticket.seats.some((seat) => seat.transferStatus.toLowerCase().includes('pending')) && (
          <p className="mb-3 rounded-md bg-[#172d58] px-3 py-2 text-sm font-bold text-blue-100">{t('digitalPassProcessing')}</p>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-sm font-normal text-[#C8C8D2]">{getTicketVenueLabel(ticket)}</p>
          <span className="flex shrink-0 items-center gap-2 text-sm font-bold text-white/90">
            <DualTicketIcon size={16} className="text-white" />
            <span>x{count}</span>
          </span>
        </div>
      </div>
      {ticket.listingEnabled && (
        <section aria-label={`${ticket.artist} listing prices`} className="mx-3 mb-3 border border-[var(--home-border)] bg-[var(--home-card)] text-[var(--home-title)]">
          {ticket.seats.map((seat) => (
            <div key={seat.id} className="border-b border-white/10 last:border-b-0">
              <div className="grid grid-cols-3 gap-2 bg-[var(--home-info)] px-3 py-3 text-left">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--home-muted)]">Section</p>
                  <p className="mt-1 truncate text-sm font-extrabold">{seat.section || '—'}</p>
                </div>
                <div className="min-w-0 text-center">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--home-muted)]">Row</p>
                  <p className="mt-1 truncate text-sm font-extrabold">{seat.row || '—'}</p>
                </div>
                <div className="min-w-0 text-right">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--home-muted)]">Seat</p>
                  <p className="mt-1 truncate text-sm font-extrabold">{seat.seat || '—'}</p>
                </div>
              </div>
              <div className="flex min-h-12 items-center gap-2 bg-[var(--home-row)] px-3 py-2">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#686868] text-white" aria-hidden="true"><RefreshCw size={17} /></span>
                <p className="min-w-0 flex-1 text-sm text-[var(--home-title)]">Listed for: {getCurrencyPrefix(ticket.currency)}{listedPrice.toFixed(2)}</p>
                <button type="button" onClick={() => openListingPrice(ticket.id)} aria-label={`Edit listed price for ${ticket.artist}, seat ${seat.seat}`} className="flex size-10 shrink-0 items-center justify-center rounded-md text-[var(--home-title)] hover:bg-[var(--home-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-title)]">
                  <Pencil size={19} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => updateTicket(ticket.id, { listingEnabled: false })} aria-label={`Turn off listing for ${ticket.artist}`} className="flex size-10 shrink-0 items-center justify-center rounded-md text-[var(--home-title)] hover:bg-[var(--home-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-title)]">
                  <Trash2 size={19} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
      <button
        type="button"
        onClick={onView}
        disabled={!onView}
        className="h-10 w-full bg-tm-blue text-base font-bold text-white transition-colors enabled:hover:bg-tm-blue-light"
      >
        {t('viewTickets')}
      </button>
    </article>
  )
}
