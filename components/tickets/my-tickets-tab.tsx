'use client'

import { useEffect, useState } from 'react'
import { useApp } from '@/lib/store'
import { TicketsLanding } from './landing'
import { OrderDetails } from './order-details'
import { Safetix } from './safetix'
import { TicketDetailsSkeleton } from './tickets-skeleton'

export function MyTicketsTab() {
  const { ticketView, tickets } = useApp()
  const [loadingDetails, setLoadingDetails] = useState(false)
  const ticket = tickets.find((t) => t.id === ticketView.id && t.visible)

  useEffect(() => {
    if (ticketView.view !== 'details') {
      setLoadingDetails(false)
      return
    }

    setLoadingDetails(true)
    const timer = window.setTimeout(() => setLoadingDetails(false), 450)
    return () => window.clearTimeout(timer)
  }, [ticketView.view, ticketView.id])

  if (ticket && ticketView.view === 'details' && loadingDetails) return <TicketDetailsSkeleton />
  if (ticket && ticketView.view === 'details') return <OrderDetails key={ticket.id} ticket={ticket} />
  if (ticket && ticketView.view === 'safetix') return <Safetix ticket={ticket} />
  return <TicketsLanding />
}
