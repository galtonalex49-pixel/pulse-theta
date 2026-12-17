'use client'

import { Skeleton } from '@/components/ui/skeleton'

export function TicketDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading ticket details" aria-busy="true" className="h-full overflow-hidden bg-black px-2">
      <span className="sr-only">Loading ticket details</span>
      <div aria-hidden="true" className="flex h-full flex-col gap-4 overflow-hidden px-2 pt-4">
        <Skeleton className="aspect-[16/9] w-full rounded-none bg-white/[0.14]" />
        <Skeleton className="h-20 w-full rounded-none bg-white/[0.12]" />
        <Skeleton className="h-14 w-full rounded-none bg-white/[0.14]" />
        <div className="grid grid-cols-2 gap-3"><Skeleton className="h-11 bg-white/[0.12]" /><Skeleton className="h-11 bg-white/[0.12]" /></div>
        <Skeleton className="h-16 w-full rounded-none bg-white/[0.12]" />
        {[0, 1].map((item) => <Skeleton key={item} className="h-24 w-full rounded-none bg-white/[0.14]" />)}
      </div>
    </div>
  )
}

export function TicketsSkeleton() {
  return (
    <div role="status" aria-label="Loading your tickets" aria-busy="true" className="h-full overflow-hidden bg-[#0a0a0c] pb-6">
      <span className="sr-only">Loading your tickets</span>
      <header aria-hidden="true" className="border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top),12px)]">
        <Skeleton className="mx-auto h-6 w-32 bg-white/[0.14]" />
        <div className="mt-5 grid grid-cols-2 gap-4">
          <Skeleton className="h-10 rounded-none bg-white/[0.12]" />
          <Skeleton className="h-10 rounded-none bg-white/[0.12]" />
        </div>
      </header>
      <div aria-hidden="true" className="flex flex-col gap-4 px-4 pt-5">
        {[0, 1, 2].map((card) => (
          <section key={card} className="overflow-hidden border border-white/[0.12] bg-[#17171b]">
            <Skeleton className="h-40 rounded-none bg-white/[0.12]" />
            <div className="flex flex-col gap-3 px-4 py-4">
              <Skeleton className="h-5 w-4/5 bg-white/[0.14]" />
              <Skeleton className="h-4 w-3/5 bg-white/[0.12]" />
              <Skeleton className="h-10 w-full rounded-none bg-white/[0.14]" />
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
