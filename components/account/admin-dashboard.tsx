'use client'

import { useEffect, useId, useState } from 'react'
import useSWR from 'swr'
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, Moon, Plus, RefreshCw, Search, Sun, Trash2 } from 'lucide-react'
import { resizeSeats, useApp } from '@/lib/store'
import { dateBadge, generateOrderNumber } from '@/lib/format'
import { getCurrencyForCountry, getCurrencyPrefix } from '@/lib/currency'
import { getTicketVenueLabel } from '@/lib/event-display'
import type { ReceiptChargeLine, ReceiptSettings, Seat, TMEvent, Ticket } from '@/lib/types'
import { getNewTicketPurchaseDefaults, getPurchaseDate, getReceiptFeeLines, getReceiptOrderDate, getReceiptSubtotal, getReceiptTaxLines, getReceiptTotal } from '@/lib/receipt'
import { DualTicketIcon } from '../icons'
import { useTheme } from '@/lib/theme'

const SALE_STATUS_LABELS: Partial<Record<string, string>> = {
  offsale: 'Sold out',
  cancelled: 'Cancelled',
  postponed: 'Postponed',
  rescheduled: 'Rescheduled',
}

const fetchEvents = async (url: string): Promise<{ events: TMEvent[] }> => {
  try {
    const response = await fetch(url)
    if (!response.ok) return { events: [] }
    const payload = await response.json()
    return { events: Array.isArray(payload?.events) ? payload.events : [] }
  } catch {
    return { events: [] }
  }
}

function formatEventDateTime(value: string | null): string {
  if (!value) return 'Date and time to be announced'
  const [date, time] = value.split('T')
  const [year, month, day] = date.split('-').map(Number)
  const [hour = 0, minute = 0] = (time ?? '').split(':').map(Number)
  if (![year, month, day].every(Number.isFinite)) return value.replace('T', ' · ')

  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)))
  const timeLabel = time
    ? new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
        .format(new Date(Date.UTC(2020, 0, 1, hour, minute)))
    : 'Time TBA'
  return `${dateLabel} · ${timeLabel} local`
}

const UNDO_WINDOW_MS = 8000

const inputCls =
  'h-12 w-full min-w-0 rounded-md border border-white/15 bg-[#1a1a1a] px-3 text-base text-white outline-none placeholder:text-white/30 focus:border-tm-blue-light'

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </label>
  )
}

function OrderNumberField({
  value,
  onChange,
  onRefresh,
  eventName,
}: {
  value: string
  onChange: (value: string) => void
  onRefresh: () => void
  eventName: string
}) {
  const inputId = useId()

  return (
    <div className="block min-w-0">
      <label htmlFor={inputId} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">
        Order number
      </label>
      <div className="flex min-w-0">
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputCls} rounded-r-none border-r-0`}
        />
        <button
          type="button"
          onClick={onRefresh}
          aria-label={`Generate a new order number for ${eventName || 'this event'}`}
          title="Generate a new order number"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-r-md border border-white/15 bg-[#1a1a1a] text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tm-blue-light"
        >
          <RefreshCw size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function NumberField({
  label,
  value,
  onCommit,
  min,
  max,
  step = 1,
}: {
  label: string
  value: number
  onCommit: (v: number) => void
  min: number
  max?: number
  step?: number
}) {
  const precision = String(step).split('.')[1]?.length ?? 0
  const displayValue = Number(value.toFixed(precision)).toFixed(precision)
  const [draft, setDraft] = useState(displayValue)
  useEffect(() => setDraft(displayValue), [displayValue])

  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={draft}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          setDraft(e.target.value)
          const n = Number(e.target.value)
          const isValid = Number.isFinite(n) && n >= min && (max === undefined || n <= max) && (step < 1 || Number.isSafeInteger(n))
          if (e.target.value !== '' && isValid) onCommit(Number(n.toFixed(precision)))
        }}
        onBlur={() => setDraft(displayValue)}
        className={inputCls}
      />
    </label>
  )
}

function ReceiptAmountField({
  label,
  value,
  calculated,
  onCommit,
}: {
  label: string
  value: number | undefined
  calculated: number
  onCommit: (value: number | undefined) => void
}) {
  const inputId = useId()
  const displayValue = Number((value ?? calculated).toFixed(2)).toFixed(2)
  const [draft, setDraft] = useState(displayValue)
  useEffect(() => setDraft(displayValue), [displayValue])

  return (
    <div className="min-w-0">
      <label htmlFor={inputId} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">{label}</label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          min={0}
          step={0.01}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (!draft.trim()) {
              onCommit(undefined)
              setDraft(Number(calculated.toFixed(2)).toFixed(2))
              return
            }
            const parsed = Number(draft)
            if (Number.isFinite(parsed) && parsed >= 0) onCommit(parsed)
            else setDraft(displayValue)
          }}
          className={inputCls}
        />
        <button
          type="button"
          onClick={() => {
            onCommit(undefined)
            setDraft(Number(calculated.toFixed(2)).toFixed(2))
          }}
          className="shrink-0 rounded-md border border-white/15 px-3 text-xs font-bold text-white/75 hover:text-white"
          aria-label={`Use calculated ${label.toLowerCase()}`}
        >
          Auto
        </button>
      </div>
    </div>
  )
}

function ReceiptChargeEditor({
  title,
  singular,
  lines,
  defaultQuantity,
  onChange,
}: {
  title: string
  singular: string
  lines: ReceiptChargeLine[]
  defaultQuantity: number
  onChange: (lines: ReceiptChargeLine[]) => void
}) {
  const updateLine = (index: number, patch: Partial<ReceiptChargeLine>) =>
    onChange(lines.map((line, lineIndex) => lineIndex === index ? { ...line, ...patch } : line))

  return (
    <fieldset className="space-y-3 rounded-lg border border-white/10 p-3">
      <legend className="px-1 text-xs font-bold uppercase tracking-wider text-white/55">{title}</legend>
      {lines.map((line, index) => (
        <div key={`${title}-${index}`} className="space-y-3 rounded-md bg-white/[0.03] p-3">
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <Field label={`${singular} description`} value={line.label} onChange={(value) => updateLine(index, { label: value })} />
            </div>
            <button
              type="button"
              onClick={() => onChange(lines.filter((_, lineIndex) => lineIndex !== index))}
              aria-label={`Remove ${singular.toLowerCase()} ${index + 1}`}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-white/15 text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tm-blue-light"
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Amount per charge" value={line.unitAmount} min={0} max={100000} step={0.01} onCommit={(value) => updateLine(index, { unitAmount: value })} />
            {line.perTicket ? (
              <label className="flex min-h-12 flex-col justify-center gap-1 text-xs text-white/70">
                <span className="font-bold uppercase tracking-wider text-white/55">Charge quantity</span>
                <span>Automatically matches {defaultQuantity} ticket{defaultQuantity === 1 ? '' : 's'}</span>
              </label>
            ) : (
              <NumberField label="Number of charges" value={line.quantity} min={1} max={50} onCommit={(value) => updateLine(index, { quantity: value })} />
            )}
          </div>
          <label className="flex items-center gap-2 text-sm text-white/75">
            <input
              type="checkbox"
              checked={Boolean(line.perTicket)}
              onChange={(event) => updateLine(index, { perTicket: event.target.checked, quantity: event.target.checked ? defaultQuantity : Math.max(1, line.quantity) })}
              className="size-4 accent-[#0052e6]"
            />
            Multiply by ticket count
          </label>
        </div>
      ))}
      {lines.length === 0 && <p className="text-xs leading-5 text-white/45">No {title.toLowerCase()} added.</p>}
      <button
        type="button"
        onClick={() => onChange([...lines, { label: singular, unitAmount: 0, quantity: Math.max(1, defaultQuantity) }])}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-white/15 text-sm font-bold text-white/75 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tm-blue-light"
      >
        <Plus size={16} aria-hidden="true" /> Add {singular.toLowerCase()}
      </button>
    </fieldset>
  )
}

function TicketmasterSearch({ onPick }: { onPick: (e: TMEvent) => void }) {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350)
    return () => clearTimeout(t)
  }, [query])

  const { data, isLoading } = useSWR(
    debounced.length >= 2 ? `/api/ticketmaster?keyword=${encodeURIComponent(debounced)}&size=200&sort=date,asc&includeTBA=yes&includeTBD=yes` : null,
    fetchEvents,
    { revalidateOnFocus: false },
  )

  return (
    <div className="rounded-lg border border-tm-blue/50 bg-[#141b33] p-3">
      <label className="block">
        <span className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/70">
          <Search size={14} aria-hidden="true" />
          Live Ticketmaster Search
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search artists, teams, venues…"
          className={inputCls}
        />
      </label>
      {isLoading && <p className="mt-3 text-sm text-white/60">Searching Ticketmaster…</p>}
      {debounced.length >= 2 && !isLoading && (data?.events.length ?? 0) === 0 && (
        <p className="mt-3 text-sm text-white/60">No matching events.</p>
      )}
      {data && data.events.length > 0 && (
        <ul className="mt-3 flex max-h-[320px] flex-col gap-2 overflow-y-auto">
          {data.events.map((event) => (
            <li key={event.id}>
              <button
                type="button"
                onClick={() => {
                  onPick(event)
                  setQuery('')
                }}
                className="flex w-full items-center gap-3 rounded-md bg-[#1a1a1a] text-left hover:bg-[#262626]"
              >
                {event.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={event.image} alt="" className="h-20 w-20 shrink-0 rounded-l-md object-cover" />
                ) : (
                  <span className="h-20 w-20 shrink-0 rounded-l-md bg-[#2a2a2a]" />
                )}
                <span className="min-w-0 flex-1 py-2 pr-3">
                  <span className="type-event-title block truncate text-sm font-extrabold">{event.name}</span>
                  <span className="mt-0.5 block break-words text-xs leading-4 text-white/75">{formatEventDateTime(event.dateTime)}</span>
                  <span className="mt-0.5 block break-words text-xs leading-4 text-white/60">{event.venue || 'Venue to be announced'}</span>
                  <span className="mt-0.5 block break-words text-xs leading-4 text-white/60">
                    {[event.city, event.state || event.countryCode].filter(Boolean).join(', ') || 'Location to be announced'}
                    {SALE_STATUS_LABELS[event.saleStatus ?? 'onsale'] && (
                      <span className="ml-2 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {SALE_STATUS_LABELS[event.saleStatus ?? 'onsale']}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const CUSTOM_OPTION = '__custom__'

type SeatMapSection = NonNullable<Ticket['seatMapSections']>[number]

const GENERAL_ADMISSION_FALLBACK: SeatMapSection[] = [
  { label: 'GA PIT', type: 'general_admission' },
  { label: 'General Admission (GA)', type: 'general_admission' },
  { label: 'FLOOR', type: 'general_admission' },
  { label: 'LAWN', type: 'general_admission' },
  { label: 'VIP Pit / Early Entry', type: 'general_admission' },
  { label: 'Standing Room Only (SRO)', type: 'general_admission' },
]

const makeNumberedSections = (start: number, end: number): SeatMapSection[] =>
  Array.from({ length: end - start + 1 }, (_, index) => ({ label: String(start + index), type: 'reserved' as const }))

const RESERVED_SEATING_FALLBACK: SeatMapSection[] = [
  ...makeNumberedSections(1, 16),
  ...makeNumberedSections(101, 130),
  ...makeNumberedSections(201, 230),
]

function getSeatMapSections(ticket: Ticket): SeatMapSection[] {
  const sections = ticket.seatMapSections ?? []
  if (sections.length > 0) {
    return sections.map((section) => ({
      ...section,
      type: section.type === 'general_admission' || /\b(GA|GENERAL ADMISSION|STANDING|PIT|LAWN)\b/i.test(`${section.type ?? ''} ${section.label}`) ? 'general_admission' : 'reserved',
    }))
  }

  if (/tacoma dome/i.test(ticket.venue)) {
    return [
      { label: 'GA PIT', type: 'general_admission' },
      ...makeNumberedSections(2, 16),
      ...makeNumberedSections(101, 121),
      ...makeNumberedSections(202, 225),
    ]
  }

  return [...GENERAL_ADMISSION_FALLBACK, ...RESERVED_SEATING_FALLBACK]
}

const TICKET_OFFERS = [
  'Artist Presale',
  'General Sale',
  'American Express® Presale',
  'Official Platinum',
  'VIP Nation Presale',
  'Spotify Presale',
  'Citi® Cardmember Presale',
  'Verified Resale Ticket',
]

const TICKET_FORMATS = [
  { id: 'reserved', title: 'Reserved Seating', subtitle: 'Section · Row · Seat' },
  { id: 'general_admission', title: 'General Admission', subtitle: 'Floor · Pit · GA · VIP' },
] as const

function SelectField({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">{label}</span>
      <span className="relative block">
        <select value={value} onChange={(event) => onChange(event.target.value)} className={`${inputCls} appearance-none pr-10`}>
          {children}
        </select>
        <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/60" />
      </span>
    </label>
  )
}

function TicketFormatSelector({ ticket, onChange }: { ticket: Ticket; onChange: (patch: Partial<Ticket>) => void }) {
  const labelId = useId()
  const [sectionSearch, setSectionSearch] = useState('')
  const format = ticket.ticketFormat ?? 'reserved'
  const [openFormat, setOpenFormat] = useState<string | null>(format)
  const section = ticket.seats[0]?.section ?? ''
  const mapSections = getSeatMapSections(ticket)
  const isGA = format === 'general_admission'
  const options = mapSections.filter((item) => isGA ? item.type === 'general_admission' : item.type !== 'general_admission')
  const filteredOptions = options.filter((item) => item.label.toLowerCase().includes(sectionSearch.trim().toLowerCase()))
  const isKnownOffer = TICKET_OFFERS.includes(ticket.purchaseType)
  const setSection = (value: string) => onChange({ seats: ticket.seats.map((seat) => ({ ...seat, section: value })) })
  const selectedSectionIsListed = options.some((item) => item.label === section)

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <SelectField
          label="Ticket Offer / Sale Type"
          value={isKnownOffer ? ticket.purchaseType : CUSTOM_OPTION}
          onChange={(value) => onChange({ purchaseType: value === CUSTOM_OPTION ? '' : value })}
        >
          {TICKET_OFFERS.map((offer) => <option key={offer} value={offer}>{offer}{offer === 'Artist Presale' ? ' (Default)' : ''}</option>)}
          <option value={CUSTOM_OPTION}>Custom (Manual Input)</option>
        </SelectField>
        {!isKnownOffer && (
          <Field label="Custom offer / presale label" value={ticket.purchaseType} placeholder="Enter offer or presale name" onChange={(value) => onChange({ purchaseType: value })} />
        )}
      </div>

      <div className="space-y-3">
        <span id={labelId} className="block text-xs font-bold uppercase tracking-wider text-white/55">Ticket format</span>
        <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-3">
          {TICKET_FORMATS.map((option) => {
            const active = format === option.id
            return (
              <button key={option.id} type="button" role="radio" aria-checked={active} aria-expanded={openFormat === option.id} aria-controls={`${labelId}-${option.id}-options`} onClick={() => {
                if (active) {
                  setOpenFormat((current) => current === option.id ? null : option.id)
                  return
                }
                const nextFormat = option.id as Ticket['ticketFormat']
                const nextSections = mapSections.filter((item) => item.type === nextFormat)
                const currentSectionMatches = nextSections.some((item) => item.label === section)
                onChange({
                  ticketFormat: nextFormat,
                  ...(!currentSectionMatches && nextSections[0] ? { seats: ticket.seats.map((seat) => ({ ...seat, section: nextSections[0].label })) } : {}),
                })
                setOpenFormat(option.id)
              }}
                className={`relative flex min-h-[104px] flex-col items-start justify-between gap-3 rounded-xl border-2 p-3 pr-11 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tm-blue-light ${active ? 'border-tm-blue bg-tm-blue/15' : 'border-white/15 bg-[#1a1a1a] hover:border-white/35'}`}>
                <span className={`rounded-md bg-tm-blue px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-white ${active ? '' : 'invisible'}`}>PICKED</span>
                <span className="block"><span className="block text-base font-extrabold leading-tight text-white">{option.title}</span><span className="mt-1 block text-xs leading-snug text-white/60">{option.subtitle}</span></span>
                {active && <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-tm-blue text-white"><Check size={16} strokeWidth={3} aria-hidden="true" /></span>}
              </button>
            )
          })}
        </div>

        <div id={`${labelId}-${format}-options`} hidden={openFormat !== format} className="space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-white/55">{isGA ? 'General admission area' : 'Section'}</span>
          {options.length > 0 && (
            <button
              type="button"
              aria-pressed={!selectedSectionIsListed}
              onClick={() => setSection('')}
              className={`min-h-10 w-full rounded-md border border-dashed px-3 text-left text-sm font-bold ${!selectedSectionIsListed ? 'border-tm-blue bg-tm-blue/20 text-white' : 'border-white/20 text-white/75 hover:border-white/40'}`}
            >
              Custom (Manual Input)
            </button>
          )}
          {(options.length === 0 || !selectedSectionIsListed) && <Field label={isGA ? 'Manual area / zone name' : 'Manual section name'} value={section} placeholder={isGA ? 'e.g. FLOOR STANDING ROOM ONLY' : 'e.g. 101, Club 3'} onChange={setSection} />}
          {options.length > 0 && (
            <>
              <label className="relative block">
                <Search size={17} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45" />
                <input type="search" value={sectionSearch} onChange={(event) => setSectionSearch(event.target.value)} placeholder={`Search ${isGA ? 'areas' : 'sections'}…`} className={`${inputCls} pl-10`} />
              </label>
              <div role="listbox" aria-label={isGA ? 'Available admission areas' : 'Available seating sections'} className="grid max-h-52 grid-cols-3 gap-2 overflow-y-auto rounded-md border border-white/10 bg-[#111] p-2 sm:grid-cols-4">
                {filteredOptions.map((item) => (
                  <button key={item.label} type="button" role="option" aria-selected={section === item.label} onClick={() => setSection(item.label)} className={`min-h-10 rounded-md border px-2 text-sm font-bold ${section === item.label ? 'border-tm-blue bg-tm-blue/20 text-white' : 'border-white/10 bg-[#1a1a1a] text-white/75 hover:border-white/30'}`}>
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function SeatEditor({ ticket, seat, onChange }: { ticket: Ticket; seat: Seat; onChange: (patch: Partial<Seat>) => void }) {
  const isReserved = (ticket.ticketFormat ?? 'reserved') === 'reserved'
  return (
    <fieldset className="rounded-lg border border-white/10 p-3">
      <legend className="px-1 text-xs font-bold uppercase tracking-wider text-white/55">Shared ticket details</legend>
      <p className="mb-3 text-xs leading-5 text-white/55">One set of details applies to all {ticket.seats.length} ticket{ticket.seats.length === 1 ? '' : 's'}. Reserved seats continue sequentially from the starting seat.</p>
      <div className={`grid gap-2 ${isReserved ? 'grid-cols-3' : 'grid-cols-1'}`}>
        <Field label={isReserved ? 'Section' : 'Admission area'} value={seat.section} onChange={(v) => onChange({ section: v })} />
        {isReserved && (
          <>
            <Field label="Row" value={seat.row} onChange={(v) => onChange({ row: v })} />
            <Field label="Starting seat" value={seat.seat} onChange={(v) => onChange({ seat: v })} />
          </>
        )}
      </div>
      <div className="mt-3">
        <Field label="Transfer status text" value={seat.transferStatus} placeholder="e.g. Transfer Accepted: TOM B (empty = none)" onChange={(v) => onChange({ transferStatus: v })} />
      </div>
      <div className="mt-3">
        <Field label="Receipt ticket name" value={seat.ticketType ?? ticket.ticketTypeOverride ?? ticket.purchaseType} onChange={(v) => onChange({ ticketType: v })} />
      </div>
    </fieldset>
  )
}

function TicketEditor({ ticket, defaultOpen, defaultTab = 'event' }: { ticket: Ticket; defaultOpen: boolean; defaultTab?: 'event' | 'ticket' | 'receipt' | 'listing' | 'price' }) {
  const { updateTicket, deleteTicket, tickets } = useApp()
  const [open, setOpen] = useState(defaultOpen)
  const [activeTab, setActiveTab] = useState<'event' | 'ticket' | 'receipt' | 'listing' | 'price'>(defaultTab)
  const patch = (p: Partial<Ticket>) => updateTicket(ticket.id, p)
  const patchReceipt = (receiptPatch: Partial<ReceiptSettings>) =>
    patch({ receipt: { ...ticket.receipt, ...receiptPatch } })
  const feeLines = getReceiptFeeLines(ticket)
  const taxLines = getReceiptTaxLines(ticket)
  const newOrderNumber = () => generateOrderNumber(tickets.map((item) => item.orderNumber))

  const applyEvent = (event: TMEvent) => {
    const currency = getCurrencyForCountry(event.countryCode)
    const purchaseDefaults = getNewTicketPurchaseDefaults()
    patch({
      artist: event.name,
      venue: event.venue || ticket.venue,
      venueCity: event.city ?? '',
      venueState: event.state ?? '',
      countryCode: event.countryCode || ticket.countryCode,
      posterUrl: event.image ?? ticket.posterUrl,
      dateTime: event.dateTime ?? ticket.dateTime,
      purchaseDate: purchaseDefaults.purchaseDate,
      venueLocation: event.venueLocation || ticket.venueLocation,
      receipt: { ...ticket.receipt, orderDate: purchaseDefaults.orderDate, ...(currency ? { currencyPrefix: getCurrencyPrefix(currency) } : {}) },
      ...(currency ? { currency } : {}),
      presenter: event.promoter ? `${event.promoter.toUpperCase()} PRESENTS` : ticket.presenter,
      orderNumber: newOrderNumber(),
      lat: event.lat ?? ticket.lat,
      lng: event.lng ?? ticket.lng,
      seatMapUrl: event.seatMapUrl ?? undefined,
      seatMapSections: event.seatMapSections ?? [],
    })
  }

  const editSeat = (id: string, p: Partial<Seat>) => {
    const baseSeat = ticket.seats[0]
    if (!baseSeat || baseSeat.id !== id) return
    const start = Number.parseInt(p.seat ?? baseSeat.seat, 10)
    patch({ seats: ticket.seats.map((seat, index) => ({
      ...seat,
      ...p,
      ...(p.seat !== undefined && Number.isFinite(start) ? { seat: String(start + index) } : {}),
      ...(p.section !== undefined ? { section: p.section } : {}),
      ...(p.row !== undefined ? { row: p.row } : {}),
    })) })
  }

  return (
    <li className="overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ticket.posterUrl}
          alt={`${ticket.artist} poster preview`}
          className={`h-[190px] w-full object-cover object-top ${ticket.visible ? '' : 'opacity-40 grayscale'}`}
        />
        <span className="absolute bottom-0 left-0 max-w-[90%] truncate bg-[#141414] px-4 pb-2 pt-3 text-xs font-extrabold uppercase tracking-wide">
          {dateBadge(ticket.dateTime)}
        </span>
      </div>
      <div className="flex items-center gap-3 px-4 py-4">
        <div className="min-w-0 flex-1">
          <h3 className="type-event-title truncate text-xl font-extrabold uppercase">{ticket.artist || 'Untitled'}</h3>
          <p className="flex items-center gap-2 truncate text-sm text-white/60">
            <span className="truncate">{getTicketVenueLabel(ticket)}</span>
            <DualTicketIcon size={16} className="shrink-0 text-white" />
            <span className="shrink-0">x{ticket.seats.length}</span>
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={ticket.visible}
          aria-label={`${ticket.artist} visible in My Tickets`}
          onClick={() => patch({ visible: !ticket.visible })}
          className={`flex h-10 w-[88px] shrink-0 items-center rounded-full px-1 text-xs font-extrabold transition-colors ${
            ticket.visible ? 'justify-end bg-tm-blue' : 'justify-start bg-[#5d5d5d]'
          }`}
        >
          {!ticket.visible && <span className="pl-3 pr-2 text-white/90">OFF</span>}
          <span className="h-8 w-8 shrink-0 rounded-full bg-white" />
          {ticket.visible && <span className="order-first pl-3 pr-2">ON</span>}
        </button>
      </div>

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="h-11 w-full rounded-md border border-white/15 text-sm font-bold"
        >
          {open ? 'Hide Fields' : 'Edit Fields'}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 px-4 pb-5 pt-4">
          <div role="tablist" aria-label={`Edit ${ticket.artist || 'ticket'} details`} className="mb-4 grid grid-cols-2 gap-2">
            {([
              ['event', 'Event & venue'],
              ['ticket', 'Ticket details'],
              ['receipt', 'Fees & receipt'],
              ['listing', 'Listing'],
              ['price', 'Listing price'],
            ] as const).map(([tab, label]) => (
              <button key={tab} type="button" role="tab" id={`${ticket.id}-${tab}-tab`} aria-selected={activeTab === tab} aria-controls={`${ticket.id}-${tab}-panel`} onClick={() => setActiveTab(tab)} className={`min-h-11 rounded-md border px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tm-blue-light ${activeTab === tab ? 'border-tm-blue bg-tm-blue/20 text-white' : 'border-white/15 text-white/65 hover:border-white/35 hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>

          <section role="tabpanel" id={`${ticket.id}-event-panel`} aria-labelledby={`${ticket.id}-event-tab`} hidden={activeTab !== 'event'} className={activeTab === 'event' ? 'flex flex-col gap-4' : 'hidden'}>
            <TicketmasterSearch onPick={applyEvent} />
            <Field label="Event title" value={ticket.artist} onChange={(v) => patch({ artist: v })} />
            <Field label="Venue name" value={ticket.venue} onChange={(v) => patch({ venue: v })} />
            <Field label="Poster image URL" value={ticket.posterUrl} onChange={(v) => patch({ posterUrl: v })} />
            <Field label="Date & time" type="datetime-local" value={ticket.dateTime} onChange={(v) => v && patch({ dateTime: v })} />
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Venue latitude" value={ticket.lat} min={-90} max={90} step={0.0001} onCommit={(v) => patch({ lat: v })} />
              <NumberField label="Venue longitude" value={ticket.lng} min={-180} max={180} step={0.0001} onCommit={(v) => patch({ lng: v })} />
            </div>
            <OrderNumberField value={ticket.orderNumber} onChange={(value) => patch({ orderNumber: value })} onRefresh={() => patch({ orderNumber: newOrderNumber() })} eventName={ticket.artist} />
            <label className="block min-w-0"><span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">Entry info</span><select value={['Upper Level', 'Lower Level', 'Floor General Admission Pit'].includes(ticket.entryInfo ?? '') ? ticket.entryInfo : ticket.entryInfo ? '__custom__' : 'Upper Level'} onChange={(e) => patch({ entryInfo: e.target.value === '__custom__' ? (ticket.entryInfo && !['Upper Level', 'Lower Level', 'Floor General Admission Pit'].includes(ticket.entryInfo) ? ticket.entryInfo : '') : e.target.value })} className={inputCls}><option>Upper Level</option><option>Lower Level</option><option>Floor General Admission Pit</option><option value="__custom__">Custom</option></select></label>
            {ticket.entryInfo && !['Upper Level', 'Lower Level', 'Floor General Admission Pit'].includes(ticket.entryInfo) && <Field label="Custom entry info" value={ticket.entryInfo} onChange={(v) => patch({ entryInfo: v })} />}
            <Field label="Presenter override" value={ticket.presenter ?? ''} onChange={(v) => patch({ presenter: v })} />
            <label className="block"><span className="sr-only">Policy notice</span><select aria-label="Policy notice" value={ticket.policyNotice ?? 'NO BAGS PERMITTED'} onChange={(e) => patch({ policyNotice: e.target.value })} className={inputCls}><option>NO BAGS PERMITTED</option><option>CLEAR BAG POLICY ONLY (MAX 12&quot; x 6&quot; x 12&quot;)</option><option>MOBILE ENTRY ONLY - NO PAPER TICKETS</option></select></label>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Event city" value={ticket.venueCity ?? ''} onChange={(v) => patch({ venueCity: v })} />
              <Field label="State / province" value={ticket.venueState ?? ''} onChange={(v) => patch({ venueState: v.toUpperCase() })} />
            </div>
            <Field label="Event country code" value={ticket.countryCode ?? ''} onChange={(value) => {
              const countryCode = value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2)
              const currency = getCurrencyForCountry(countryCode)
              patch({ countryCode, ...(currency ? { currency, receipt: { ...ticket.receipt, currencyPrefix: getCurrencyPrefix(currency) } } : {}) })
            }} />
            <Field label="Venue address" value={ticket.venueLocation ?? ''} onChange={(v) => patch({ venueLocation: v })} />
          </section>

          <section role="tabpanel" id={`${ticket.id}-ticket-panel`} aria-labelledby={`${ticket.id}-ticket-tab`} hidden={activeTab !== 'ticket'} className={activeTab === 'ticket' ? 'flex flex-col gap-4' : 'hidden'}>
            <TicketFormatSelector ticket={ticket} onChange={patch} />
            <Field label="Purchase date" type="datetime-local" value={getPurchaseDate(ticket)} onChange={(v) => v && patch({ purchaseDate: v })} />
            <NumberField label="Quantity" value={ticket.seats.length} min={1} max={50} onCommit={(q) => patch({ quantity: q, seats: resizeSeats(ticket.seats, q) })} />
            {ticket.seats[0] && <SeatEditor ticket={ticket} seat={ticket.seats[0]} onChange={(p) => editSeat(ticket.seats[0].id, p)} />}
            <fieldset className="flex flex-col gap-3 rounded-lg border border-tm-blue/40 bg-[#141b33] p-3">
              <legend className="px-1 text-xs font-bold uppercase tracking-wider text-white/70">Barcode behavior</legend>
              <label className="block min-w-0"><span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">Barcode mode</span><select value={ticket.barcodeMode ?? 'countdown'} onChange={(e) => patch({ barcodeMode: e.target.value as Ticket['barcodeMode'] })} className={inputCls}><option value="active">Active immediately</option><option value="countdown">Countdown until active</option></select></label>
              {(ticket.barcodeMode ?? 'countdown') === 'countdown' && <div className="grid grid-cols-3 gap-2"><NumberField label="Hours" value={ticket.barcodeCountdownHours ?? 72} min={0} max={8760} onCommit={(v) => patch({ barcodeCountdownHours: v })} /><NumberField label="Minutes" value={ticket.barcodeCountdownMinutes ?? 0} min={0} max={59} onCommit={(v) => patch({ barcodeCountdownMinutes: v })} /><NumberField label="Seconds" value={ticket.barcodeCountdownSeconds ?? 0} min={0} max={59} onCommit={(v) => patch({ barcodeCountdownSeconds: v })} /></div>}
              <p className="text-xs leading-5 text-white/55">The barcode becomes active when the event is within the configured countdown window.</p>
            </fieldset>
          </section>

          <section role="tabpanel" id={`${ticket.id}-listing-panel`} aria-labelledby={`${ticket.id}-listing-tab`} hidden={activeTab !== 'listing'} className={activeTab === 'listing' ? 'flex flex-col gap-4' : 'hidden'}>
            <div className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#1a1a1a] p-4">
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold">Show listing below this ticket</h4>
                <p className="mt-1 text-xs leading-5 text-white/55">When ON, each seat and its listed price appears beneath the ticket card.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(ticket.listingEnabled)}
                aria-label={`${ticket.artist || 'Ticket'} listing display`}
                onClick={() => patch({ listingEnabled: !ticket.listingEnabled })}
                className={`flex h-10 w-[82px] shrink-0 items-center rounded-full px-1 text-xs font-extrabold transition-colors ${ticket.listingEnabled ? 'justify-end bg-tm-blue' : 'justify-start bg-[#5d5d5d]'}`}
              >
                {!ticket.listingEnabled && <span className="pl-3 pr-2 text-white/90">OFF</span>}
                <span className="size-8 shrink-0 rounded-full bg-white" />
                {ticket.listingEnabled && <span className="order-first pl-3 pr-2 text-white">ON</span>}
              </button>
            </div>
          </section>

          <section role="tabpanel" id={`${ticket.id}-price-panel`} aria-labelledby={`${ticket.id}-price-tab`} hidden={activeTab !== 'price'} className={activeTab === 'price' ? 'flex flex-col gap-4' : 'hidden'}>
            <NumberField label="Listed price per seat" value={ticket.listingPrice ?? ticket.ticketPrice ?? 360} min={0} max={100000} step={0.01} onCommit={(value) => patch({ listingPrice: value })} />
            <p className="text-xs leading-5 text-white/55">This amount is shown for each seat when the listing display is ON.</p>
          </section>

          <section role="tabpanel" id={`${ticket.id}-receipt-panel`} aria-labelledby={`${ticket.id}-receipt-tab`} hidden={activeTab !== 'receipt'} className={activeTab === 'receipt' ? 'flex flex-col gap-4' : 'hidden'}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Currency code" value={ticket.currency ?? 'USD'} onChange={(value) => {
                const currency = value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
                patch({ currency, receipt: { ...ticket.receipt, currencyPrefix: getCurrencyPrefix(currency) } })
              }} />
              <Field label="Currency / price prefix" value={ticket.receipt?.currencyPrefix ?? getCurrencyPrefix(ticket.currency)} onChange={(value) => patchReceipt({ currencyPrefix: value })} />
              <NumberField label="Default ticket price" value={ticket.ticketPrice ?? 0} min={0} max={100000} step={0.01} onCommit={(v) => patch({ ticketPrice: v })} />
            </div>
            <Field label="Receipt order date" value={getReceiptOrderDate(ticket)} onChange={(v) => patchReceipt({ orderDate: v })} placeholder="MM/DD/YY" />
            <fieldset className="flex flex-col gap-3 rounded-lg border border-white/10 p-3">
              <legend className="px-1 text-xs font-bold uppercase tracking-wider text-white/55">Receipt totals & delivery</legend>
              <ReceiptAmountField label="Subtotal" value={ticket.receipt?.subtotalOverride} calculated={getReceiptSubtotal(ticket)} onCommit={(value) => patchReceipt({ subtotalOverride: value })} />
              <Field label="Delivery method" value={ticket.receipt?.deliveryMethod ?? 'Mobile'} onChange={(v) => patchReceipt({ deliveryMethod: v })} />
              <NumberField label="Delivery amount" value={ticket.receipt?.deliveryCostAmount ?? 0} min={0} max={100000} step={0.01} onCommit={(value) => patchReceipt({ deliveryCostAmount: value })} />
              <ReceiptAmountField label="Total" value={ticket.receipt?.totalOverride} calculated={getReceiptTotal(ticket)} onCommit={(value) => patchReceipt({ totalOverride: value })} />
            </fieldset>
            <ReceiptChargeEditor title="Fees" singular="Fee" lines={feeLines} defaultQuantity={ticket.seats.length} onChange={(lines) => patchReceipt({ feeLines: lines })} />
            <ReceiptChargeEditor title="Taxes" singular="Tax" lines={taxLines} defaultQuantity={ticket.seats.length} onChange={(lines) => patchReceipt({ taxLines: lines })} />
            <fieldset className="flex flex-col gap-3 rounded-lg border border-white/10 p-3">
              <legend className="px-1 text-xs font-bold uppercase tracking-wider text-white/55">Receipt disclaimer</legend>
              <Field label="Disclaimer heading" value={ticket.receipt?.disclaimerTitle ?? 'This is not a ticket'} onChange={(v) => patchReceipt({ disclaimerTitle: v })} />
              <Field label="Disclaimer text" value={ticket.receipt?.disclaimerBody ?? 'Please be aware, this page cannot be used for entry to an event'} onChange={(v) => patchReceipt({ disclaimerBody: v })} />
            </fieldset>
          </section>
        </div>
      )}

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => deleteTicket(ticket.id)}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-md bg-[#d4202f] text-base font-extrabold text-white hover:bg-[#b81b28]"
        >
          <Trash2 size={20} aria-hidden="true" />
          Delete Ticket Completely
        </button>
      </div>
    </li>
  )
}

export function AdminDashboard({ onBack }: { onBack: () => void }) {
  const { tickets, addTicket, moveTicket, profile, setProfile, deletedTicket, undoDelete, dismissDeletedTicket, mapStyle, setMapStyle, listingEditorTicketId } = useApp()
  const { theme, toggleTheme } = useTheme()
  const [newestId, setNewestId] = useState<string | null>(null)

  useEffect(() => {
    if (!deletedTicket) return
    const timeout = setTimeout(dismissDeletedTicket, UNDO_WINDOW_MS)
    return () => clearTimeout(timeout)
  }, [deletedTicket, dismissDeletedTicket])

  useEffect(() => {
    if (!listingEditorTicketId) return
    document.getElementById(`${listingEditorTicketId}-price-tab`)?.scrollIntoView({ block: 'center' })
  }, [listingEditorTicketId])

  return (
    <div lang="en" dir="ltr" className="h-full overflow-y-auto pb-28 pt-[max(env(safe-area-inset-top),16px)]">
      <header className="sticky top-0 z-10 flex items-center gap-4 bg-[#111] px-4 py-3">
        <button type="button" onClick={onBack} aria-label="Back to Account" className="shrink-0">
          <ArrowLeft size={30} strokeWidth={2.4} />
        </button>
        <h1 className="text-2xl font-extrabold uppercase">Admin dashboard</h1>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-pressed={theme === 'light'}
          className="ml-auto flex h-10 shrink-0 items-center gap-2 rounded-full border border-white/15 px-3 text-sm font-bold"
        >
          {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </header>

      <section className="space-y-4 px-4 pt-4" aria-label="Profile">
        <h2 className="text-xl font-extrabold">Profile</h2>
        <Field label="Full name" value={profile.name} onChange={(v) => setProfile({ name: v })} />
        <Field label="Email" type="email" value={profile.email} onChange={(v) => setProfile({ email: v })} />
        <Field label="Avatar initials" value={profile.initials} onChange={(v) => setProfile({ initials: v.toUpperCase().slice(0, 3) })} />
        <NumberField label="Account tab badge count" value={profile.accountBadgeCount} min={0} max={99} onCommit={(v) => setProfile({ accountBadgeCount: v })} />
        <p className="-mt-2 text-sm leading-5 text-white/60">Set to 0 to hide the red badge.</p>
        <NumberField label="Past events to show in My Tickets" value={profile.pastEventsToShow} min={0} onCommit={(v) => setProfile({ pastEventsToShow: Math.max(0, Math.floor(v)) })} />
      </section>

      <section className="mt-8 space-y-3 px-4" aria-labelledby="map-style-heading">
        <h2 id="map-style-heading" className="text-xl font-extrabold">Map Style</h2>
        <label className="block min-w-0">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/55">Ticket details map</span>
          <select
            value={mapStyle}
            onChange={(event) => setMapStyle(event.target.value === 'google' ? 'google' : 'osm')}
            className={inputCls}
          >
            <option value="osm">OpenStreetMap</option>
            <option value="google">Google Maps Style (Free, no API key)</option>
          </select>
        </label>
        <p className="text-sm leading-5 text-white/60">Choose how venue locations appear on ticket details.</p>
      </section>

      <section className="mt-10 px-4" aria-label="Master admin dashboard">
        <div className="mb-1 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold uppercase">Master Admin Dashboard</h2>
          <button
            type="button"
            onClick={() => setNewestId(addTicket())}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-tm-blue px-4 text-sm font-extrabold"
          >
            <Plus size={18} aria-hidden="true" />
            Add Ticket
          </button>
        </div>
        <p className="mb-5 text-sm text-white/60">
          Every field is editable. Toggle a ticket ON to show it in My Tickets, or delete it permanently.
        </p>

        {tickets.length === 0 ? (
          <p className="rounded-lg border border-dashed border-white/20 p-8 text-center text-white/60">
            No tickets. Use Add Ticket to create one.
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {tickets.map((t, index) => (
              <div key={t.id} className="relative">
                <div className="mb-2 flex items-center justify-between rounded-lg border border-white/10 bg-[#1b1b1b] px-3 py-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-white/60">Display position {index + 1}</span>
                  <div className="flex gap-2">
                    <button type="button" aria-label={`Move ${t.artist} up`} disabled={index === 0} onClick={() => moveTicket(t.id, 'up')} className="rounded-md border border-white/15 p-2 disabled:opacity-30"><ArrowUp size={16} /></button>
                    <button type="button" aria-label={`Move ${t.artist} down`} disabled={index === tickets.length - 1} onClick={() => moveTicket(t.id, 'down')} className="rounded-md border border-white/15 p-2 disabled:opacity-30"><ArrowDown size={16} /></button>
                  </div>
                </div>
                <TicketEditor ticket={t} defaultOpen={t.id === newestId || t.id === listingEditorTicketId} defaultTab={t.id === listingEditorTicketId ? 'price' : 'event'} />
              </div>
            ))}
          </div>
        )}
      </section>

      {deletedTicket && (
        <div role="status" className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
          <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-white/15 bg-[#1b1b1b] py-3 pl-4 pr-3 shadow-lg">
            <p className="min-w-0 flex-1 truncate text-sm text-white/85">
              <span className="font-bold text-white">{deletedTicket.ticket.artist || 'Ticket'}</span> deleted
            </p>
            <button
              type="button"
              onClick={undoDelete}
              className="h-10 shrink-0 rounded-full bg-tm-blue px-4 text-sm font-extrabold text-white"
            >
              Undo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
