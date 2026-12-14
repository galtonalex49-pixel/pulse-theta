import type { Seat, Ticket } from './types'
import { getCurrencyPrefix } from './currency'

export interface ReceiptLineItem {
  seat: Seat
  label: string
  unitPrice: number
}

function parseLocalDateTime(value: string) {
  const [datePart, timePart = '00:00'] = value.split('T')
  const [year, month, day] = datePart.split('-').map(Number)
  const [hours, minutes] = timePart.split(':').map(Number)
  return new Date(year, (month || 1) - 1, day || 1, hours || 0, minutes || 0)
}

const NEW_TICKET_PURCHASE_DAYS_BEFORE = 7
const NEW_TICKET_PURCHASE_HOUR = 14
const NEW_TICKET_PURCHASE_MINUTE = 53

export function getNewTicketPurchaseDefaults(createdAt: Date = new Date()) {
  const purchase = new Date(
    createdAt.getFullYear(),
    createdAt.getMonth(),
    createdAt.getDate() - NEW_TICKET_PURCHASE_DAYS_BEFORE,
    NEW_TICKET_PURCHASE_HOUR,
    NEW_TICKET_PURCHASE_MINUTE,
  )
  const pad = (value: number) => String(value).padStart(2, '0')
  const month = pad(purchase.getMonth() + 1)
  const day = pad(purchase.getDate())
  return {
    purchaseDate: `${purchase.getFullYear()}-${month}-${day}T${pad(NEW_TICKET_PURCHASE_HOUR)}:${pad(NEW_TICKET_PURCHASE_MINUTE)}`,
    orderDate: `${month}/${day}/${String(purchase.getFullYear()).slice(-2)}`,
  }
}

export function getPurchaseDate(ticket: Ticket) {
  if (ticket.purchaseDate) return ticket.purchaseDate
  const date = parseLocalDateTime(ticket.dateTime)
  date.setDate(date.getDate() - 7)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatPurchaseDate(ticket: Ticket) {
  const date = parseLocalDateTime(getPurchaseDate(ticket))
  const label = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date).toLocaleUpperCase('en-US')
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date)
  return `${label} • ${time}`
}

export function getReceiptOrderDate(ticket: Ticket) {
  if (ticket.receipt?.orderDate) return ticket.receipt.orderDate
  const [year, month, day] = getPurchaseDate(ticket).slice(0, 10).split('-')
  return `${month}/${day}/${year.slice(-2)}`
}

export function getReceiptLineItems(ticket: Ticket): ReceiptLineItem[] {
  return ticket.seats.map((seat) => ({
    seat,
    label: seat.ticketType || ticket.ticketTypeOverride || ticket.purchaseType,
    unitPrice: seat.ticketPrice ?? ticket.ticketPrice ?? 0,
  }))
}

export function getReceiptCurrencyPrefix(ticket: Ticket) {
  if (ticket.receipt?.currencyPrefix !== undefined) return ticket.receipt.currencyPrefix
  return getCurrencyPrefix(ticket.currency)
}

export function formatReceiptAmount(ticket: Ticket, value: number) {
  const formatted = value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${getReceiptCurrencyPrefix(ticket)}${formatted}`
}

function roundReceiptAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function getReceiptSubtotal(ticket: Ticket) {
  return ticket.receipt?.subtotalOverride ?? roundReceiptAmount(getReceiptLineItems(ticket).reduce((total, item) => total + item.unitPrice, 0))
}

const DEFAULT_RECEIPT_FEE_LINES = [
  { label: 'Facility Charge', unitAmount: 4.86, quantity: 1, perTicket: true },
  { label: 'Service Fee', unitAmount: 104.96, quantity: 1, perTicket: true },
  { label: 'Order Processing Fee', unitAmount: 6, quantity: 1 },
]

const DEFAULT_RECEIPT_TAX_LINES = [
  { label: 'Service Charge Tax', unitAmount: 13.64, quantity: 1, perTicket: true },
  { label: 'Ticket Tax', unitAmount: 46.54, quantity: 1, perTicket: true },
]

function syncPerTicketCharges(ticket: Ticket, lines: Array<{ label: string; unitAmount: number; quantity: number; perTicket?: boolean }>) {
  return lines.map((line) => ({
    ...line,
    quantity: line.perTicket ? ticket.seats.length : line.quantity,
  }))
}

export function getReceiptFeeLines(ticket: Ticket) {
  const lines = ticket.receipt?.feeLines ?? DEFAULT_RECEIPT_FEE_LINES
  return syncPerTicketCharges(ticket, lines)
}

export function getReceiptTaxLines(ticket: Ticket) {
  return syncPerTicketCharges(ticket, ticket.receipt?.taxLines ?? DEFAULT_RECEIPT_TAX_LINES)
}

function getChargeLinesTotal(lines: Array<{ unitAmount: number; quantity: number }>) {
  return roundReceiptAmount(lines.reduce((total, line) => total + line.unitAmount * line.quantity, 0))
}

export function getReceiptFees(ticket: Ticket) {
  return getChargeLinesTotal(getReceiptFeeLines(ticket))
}

export function getReceiptTaxes(ticket: Ticket) {
  return getChargeLinesTotal(getReceiptTaxLines(ticket))
}

export function getReceiptTotal(ticket: Ticket) {
  return ticket.receipt?.totalOverride ?? roundReceiptAmount(
    getReceiptSubtotal(ticket) + getReceiptFees(ticket) + getReceiptTaxes(ticket) + (ticket.receipt?.deliveryCostAmount ?? 0),
  )
}
