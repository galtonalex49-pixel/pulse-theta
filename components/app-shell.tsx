'use client'

import { AppProvider, useApp } from '@/lib/store'
import { useTranslation } from '@/lib/use-translation'
import { BottomNav } from './bottom-nav'
import { HomeTab } from './home/home-tab'
import { LocationSheet } from './home/location-sheet'
import { WatchlistTab } from './watchlist/watchlist-tab'
import { MyTicketsTab } from './tickets/my-tickets-tab'
import { AccountTab } from './account/account-tab'
import { ThemeProvider } from '@/lib/theme'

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
  const { tab, ticketView } = useApp()
  const immersiveTicketView = tab === 'tickets' && ticketView.view !== 'landing'

  return (
    <div lang={locale} dir={locale.startsWith('ar') ? 'rtl' : 'ltr'} className="relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-tm-black">
      <main className={`relative min-h-0 flex-1 ${immersiveTicketView ? '' : 'pb-[76px]'}`}>
        <ActiveTab />
      </main>
      {!immersiveTicketView && <BottomNav />}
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
