'use client'

import { ChevronRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { LocationPin } from '../icons'

export function HomeSkeleton({ city, showLocation = false }: { city: string; showLocation?: boolean }) {
  return (
    <div role="status" aria-label={`Loading events near ${city}`} aria-busy="true" className={`bg-[var(--skeleton-background)] pb-6 ${showLocation ? 'h-full overflow-y-auto pt-[max(env(safe-area-inset-top),16px)]' : ''}`}>
      <span className="sr-only">Loading events near {city}</span>
      {showLocation && (
        <div className="mb-3 flex min-h-9 items-center gap-2 px-4 py-1.5" aria-hidden="true">
          <LocationPin size={20} className="text-[var(--home-pin)]" />
          <span className="min-w-0 truncate text-lg font-normal leading-6 text-[var(--home-title)]">{city}</span>
          <ChevronRight size={18} className="shrink-0 text-[var(--home-title)]" />
        </div>
      )}
      <Skeleton className="mx-4 h-[56px] rounded-full" />

      <section className="mt-8" aria-hidden="true">
        <Skeleton className="mx-4 mb-4 h-6 w-[168px] rounded-none" />
        <div className="no-scrollbar flex gap-3 overflow-hidden px-4">
          {[0, 1].map((card) => (
            <div key={card} className="h-[198px] w-[248px] shrink-0 border border-[var(--home-border)] bg-[var(--home-card)]">
              <Skeleton className="skeleton-media h-[142px] rounded-none" />
              <div className="flex h-[56px] items-center gap-2 bg-[var(--home-info)] px-3 py-2">
                <div className="flex w-11 shrink-0 flex-col items-start gap-1">
                  <Skeleton className="h-2 w-6 rounded" />
                  <Skeleton className="h-7 w-8 rounded" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton className="h-3 w-4/5 rounded" />
                  <Skeleton className="h-3 w-full rounded" />
                </div>
                <Skeleton className="size-6 shrink-0 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-hidden="true">
        <div className="mb-5 flex items-center justify-between px-4">
          <Skeleton className="h-6 w-[188px] rounded-none" />
          <Skeleton className="h-4 w-12 rounded" />
        </div>
        <div className="trending-carousel no-scrollbar flex snap-x snap-mandatory gap-3 overflow-hidden px-4 pb-1">
          {[0, 1].map((column) => (
            <div key={column} className="flex w-[88%] shrink-0 snap-start flex-col gap-1">
              {[0, 1, 2].map((row) => (
                <div key={row} className="relative flex h-14 min-w-0 items-center">
                  <div className="ml-[23px] flex h-full min-w-0 flex-1 items-center border border-[var(--home-border)] bg-[var(--home-row)]">
                    <Skeleton className="h-full w-[72px] shrink-0 rounded-none" />
                    <div className="flex min-w-0 flex-1 flex-col gap-2 px-2.5">
                      <Skeleton className="h-3.5 w-4/5 rounded" />
                      <Skeleton className="h-3 w-2/5 rounded" />
                    </div>
                    <Skeleton className="mr-2 size-9 shrink-0 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-hidden="true">
        <div className="mb-4 flex items-center justify-between px-4">
          <Skeleton className="h-6 w-36 rounded" />
          <Skeleton className="h-4 w-12 rounded" />
        </div>
        <div className="no-scrollbar flex gap-3 overflow-hidden px-4">
          <Skeleton className="h-[196px] w-[220px] shrink-0 rounded-none" />
          <Skeleton className="h-[196px] w-[220px] shrink-0 rounded-none" />
        </div>
      </section>
    </div>
  )
}
