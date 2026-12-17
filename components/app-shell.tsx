'use client'

import { useEffect, useRef, useState } from 'react'
import { AppProvider, useApp } from '@/lib/store'
import type { TabId } from '@/lib/types'
import { useTranslation } from '@/lib/use-translation'
import { BottomNav } from './bottom-nav'
import { HomeTab } from './home/home-tab'
import { LocationSheet } from './home/location-sheet'
import { WatchlistTab } from './watchlist/watchlist-tab'
import { MyTicketsTab } from './tickets/my-tickets-tab'
import { AccountTab } from './account/account-tab'
import { ThemeProvider } from '@/lib/theme'
import { HomeSkeleton } from './home/home-skeleton'
import { TicketsSkeleton } from './tickets/tickets-skeleton'

function ActiveTab() {
  const { tab } = useApp()
  switch (tab) {
    case 'home':
      return <HomeTab />
    case 'watchlist':
      return <WatchlistTab />
    case 'tickets':
      return <MyTicketsTab />
    case 'account':
      return <AccountTab />
  }
}

function AppContent() {
  const { locale } = useTranslation()
  const { tab, ticketView, location, setTab } = useApp()
  const [loadingTab, setLoadingTab] = useState<TabId | null>(null)
  const loadingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const immersiveTicketView = tab === 'tickets' && ticketView.view !== 'landing'

  useEffect(() => () => {
    if (loadingTimer.current) clearTimeout(loadingTimer.current)
  }, [])

  const navigateTab = (next: TabId) => {
    if (loadingTimer.current) clearTimeout(loadingTimer.current)
    if (next === 'tickets' || next === 'home') {
      setLoadingTab(next)
      loadingTimer.current = setTimeout(() => setLoadingTab(null), 600)
    } else {
      setLoadingTab(null)
    }
    setTab(next)
  }

  return (
    <div lang={locale} dir={locale.startsWith('ar') ? 'rtl' : 'ltr'} className="relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-tm-black">
      <main className={`relative min-h-0 flex-1 ${immersiveTicketView ? '' : 'pb-[76px]'}`}>
        {loadingTab === tab && tab === 'tickets' ? <TicketsSkeleton /> : loadingTab === tab && tab === 'home' ? <HomeSkeleton city={location.name} /> : <ActiveTab />}
      </main>
      {!immersiveTicketView && <BottomNav onNavigate={navigateTab} />}
      <LocationSheet />
    </div>
  )
}

export function AppShell() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  )
}
