'use client'

import { useState } from 'react'
import { FerrisWheel, Goal, Grid2X2, Heart, Laugh, MicVocal, Tag, TentTree, Trophy, Volleyball } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useTranslation } from '@/lib/use-translation'
import { monthDay, weekdayTime } from '@/lib/format'
import type { TMEvent } from '@/lib/types'
import { LocationPin } from '../icons'

const DATE_ACCENTS = ['#e9b949', '#c8553d', '#38d6c4', '#b87aff', '#ff3b9a', '#5aa9ff']

function dateAccent(id: string) {
  const seed = Array.from(id).reduce((total, character) => total + character.charCodeAt(0), 0)
  return DATE_ACCENTS[seed % DATE_ACCENTS.length]
}

function useOpenEvent() {
  const { browse } = useApp()
  return (event: TMEvent) => {
    browse(event)
    if (event.url) window.open(event.url, '_blank', 'noopener,noreferrer')
  }
}

function EventImage({ event, className }: { event: TMEvent; className?: string }) {
  if (!event.image) return <div className={`bg-[var(--home-search)] ${className ?? ''}`} />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={event.image} alt="" loading="lazy" className={`object-cover ${className ?? ''}`} />
  )
}

function EventMenu({ event }: { event: TMEvent }) {
  const { watchlist, toggleWatchlist } = useApp()
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const saved = watchlist.some((e) => e.id === event.id)
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label={t('eventOptions')}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex size-6 flex-col items-center justify-center gap-[3px] text-[var(--home-title)]"
      >
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
      </button>
      {open && (
        <div className="absolute bottom-full right-0 z-10 mb-1 w-48 rounded-lg border border-[var(--home-border)] bg-[var(--home-card)] p-1 shadow-xl">
          <button
            type="button"
            onClick={() => {
              toggleWatchlist(event)
              setOpen(false)
            }}
            className="w-full rounded-md px-3 py-2.5 text-left text-[13px] font-semibold hover:bg-black/10"
          >
            {saved ? t('removeFromWatchlist') : t('addToWatchlist')}
          </button>
        </div>
      )}
    </div>
  )
}

function CategoryIcon({ event }: { event: TMEvent }) {
  const category = `${event.genre} ${event.segment}`.toLowerCase()
  const isFamily = ['family', 'ice show', 'ice skating', 'attraction', 'theme park'].some((term) =>
    category.includes(term),
  )
  const isArts = ['arts', 'theater', 'theatre', 'magic', 'illusion', 'spectacular'].some((term) =>
    category.includes(term),
  )
  const isMusic = ['music', 'concert', 'rock', 'pop', 'r&b', 'dance', 'electronic', 'jazz', 'country', 'hip-hop', 'soul', 'classical', 'orchestra'].some((term) =>
    category.includes(term),
  )
  const isSports = ['sports', 'wrestling', 'football', 'basketball', 'baseball', 'soccer', 'volleyball', 'hockey', 'tennis'].some((term) =>
    category.includes(term),
  )

  const Icon = isFamily
    ? category.includes('family') && !category.includes('ice show') && !category.includes('attraction')
      ? TentTree
      : FerrisWheel
    : isArts
      ? Grid2X2
      : isMusic
        ? MicVocal
        : isSports
          ? category.includes('volleyball')
            ? Volleyball
            : category.includes('soccer')
              ? Goal
              : Trophy
          : category.includes('comedy') || category.includes('stand-up')
            ? Laugh
            : Tag

  return <Icon size={12} className="shrink-0 text-[var(--home-muted)]" aria-hidden="true" />
}

function EventCard({ event, expanded = false }: { event: TMEvent; expanded?: boolean }) {
  const open = useOpenEvent()
  const { locale } = useTranslation()
  const date = event.dateTime ? monthDay(event.dateTime, locale) : null

  return (
    <article
      className={`h-[146px] shrink-0 snap-start border border-[var(--home-border)] bg-[var(--home-card)] ${
        expanded ? 'w-full' : 'w-[188px]'
      }`}
    >
      <button type="button" onClick={() => open(event)} className="relative block h-[100px] w-full text-left">
        <EventImage event={event} className="h-full w-full" />
        <span className="type-event-title absolute bottom-0 left-1/2 max-w-[calc(100%-1rem)] -translate-x-1/2 truncate bg-[var(--home-card)] px-3 py-1 text-center text-[14px] font-extrabold leading-[1.2] uppercase text-[var(--home-title)]">
          {event.name}
        </span>
      </button>
      <div className="flex h-[46px] items-center gap-2 bg-[var(--home-info)] px-2.5 py-1.5">
        {date && (
          <div className="flex shrink-0 flex-col items-start leading-none">
            <span className="text-[9px] font-medium uppercase tracking-[0.06em] text-[var(--home-muted)]">{date.month}</span>
            <span className="mt-1 text-xs font-medium leading-[16px] text-[var(--home-title)]">{date.day}</span>
            <span aria-hidden="true" className="mt-1 block h-[3px] w-6" style={{ backgroundColor: dateAccent(event.id) }} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          {event.dateTime && <p className="truncate text-[10px] leading-4 text-[var(--home-title)]">{weekdayTime(event.dateTime, locale)}</p>}
          <p className="mt-0.5 flex items-center gap-1 text-[10px] font-normal leading-4 text-[var(--home-title)]">
            <LocationPin size={14} className="text-[var(--home-pin)]" />
            <span className="truncate">{event.venue}</span>
          </p>
        </div>
        <EventMenu event={event} />
      </div>
    </article>
  )
}

export function ForYouRail({ events, expanded = false }: { events: TMEvent[]; expanded?: boolean }) {
  return (
    <div className={expanded ? 'for-you-rail flex flex-col gap-3 px-4' : 'for-you-rail no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1'}>
      {events.map((event) => (
        <EventCard key={event.id} event={event} expanded={expanded} />
      ))}
    </div>
  )
}

export function TrendingRail({ events, expanded }: { events: TMEvent[]; expanded: boolean }) {
  const { favorites, toggleFavorite } = useApp()
  const { t } = useTranslation()
  const open = useOpenEvent()
  const rankedEvents = events.slice(0, expanded ? 12 : 9)
  const columns = Array.from({ length: Math.ceil(rankedEvents.length / 3) }, (_, index) =>
    rankedEvents.slice(index * 3, index * 3 + 3),
  )

  return (
    <div
      role="region"
      aria-label="Trending events carousel"
      className="trending-carousel no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1"
    >
      {columns.map((column, columnIndex) => (
        <ol key={columnIndex} aria-label="Trending events" className="flex w-[232px] shrink-0 snap-start flex-col gap-1">
          {column.map((event, rowIndex) => {
            const rank = columnIndex * 3 + rowIndex + 1
            const liked = favorites.some((favorite) => favorite.id === event.id)
            return (
              <li key={event.id} className="relative flex h-12 min-w-0 items-center">
                <span
                  aria-label={t('rank', { rank })}
                  className="trending-rank pointer-events-none absolute left-0 top-1/2 z-10 -translate-y-1/2 text-[24px] leading-none"
                >
                  {String(rank).padStart(2, '0')}
                </span>
                <div className="ml-[20px] flex h-full min-w-0 flex-1 items-center border border-[var(--home-border)] bg-[var(--home-row)]">
                  <button
                    type="button"
                    onClick={() => open(event)}
                    className="flex h-full min-w-0 flex-1 items-center gap-2.5 pr-1 text-left"
                  >
                    <EventImage event={event} className="h-full w-[54px] shrink-0" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="type-event-title truncate text-[11px] font-semibold uppercase leading-4 text-[var(--home-title)]">
                        {event.name}
                      </span>
                      <span className="flex items-center gap-1.5 text-[10px] leading-4 text-[var(--home-muted)]">
                        <CategoryIcon event={event} />
                        <span className="truncate">{event.genre || event.segment}</span>
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={liked ? t('removeFromFavorites', { name: event.name }) : t('addToFavorites', { name: event.name })}
                    aria-pressed={liked}
                    onClick={() => toggleFavorite(event)}
                    className="flex size-9 shrink-0 items-center justify-center"
                  >
                    <Heart
                      size={18}
                      strokeWidth={1.8}
                      className={liked ? 'fill-tm-pink text-tm-pink' : 'text-[var(--home-title)]'}
                    />
                  </button>
                </div>
              </li>
            )
          })}
        </ol>
      ))}
    </div>
  )
}

export function MiniRail({ events, expanded }: { events: TMEvent[]; expanded: boolean }) {
  const open = useOpenEvent()
  const { locale } = useTranslation()
  return (
    <div
      className={
        expanded
          ? 'grid grid-cols-2 gap-3 px-4'
          : 'no-scrollbar flex snap-x gap-3 overflow-x-auto px-4'
      }
    >
      {events.map((event) => {
        const date = event.dateTime ? monthDay(event.dateTime, locale) : null
        return (
          <button
            key={event.id}
            type="button"
            onClick={() => open(event)}
            className={`flex snap-start flex-col border border-[var(--home-border)] bg-[var(--home-card)] text-left ${
              expanded ? 'min-w-0' : 'w-[184px] h-[144px] shrink-0'
            }`}
          >
            <EventImage event={event} className="h-[92px] w-full object-cover" />
            <span className="flex min-w-0 flex-col gap-0.5 px-2.5 py-1.5">
              <span className="type-event-title line-clamp-2 min-h-8 text-[11px] font-semibold uppercase leading-4 text-[var(--home-title)]">
                {event.name}
              </span>
              {date && event.dateTime && (
                <span className="text-[10px] leading-[14px] font-normal text-[var(--home-muted)]">
                  {date.month} {date.day} • {weekdayTime(event.dateTime, locale).split(' • ')[1]}
                </span>
              )}
              <span className="truncate text-[11px] text-[var(--home-muted)]">{event.venue}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function RailSection({
  title,
  children,
}: {
  title: string
  children: (expanded: boolean) => React.ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const { t } = useTranslation()
  return (
    <section className="mt-7" aria-label={title}>
      <div className="mb-3 flex items-baseline justify-between gap-3 px-4">
        <h2 className="min-w-0 flex-1 text-[13px] font-semibold leading-tight">{title}</h2>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
          className="shrink-0 whitespace-nowrap text-[11px] font-normal text-[var(--home-sub)]"
        >
          {expanded ? t('showLess') : t('viewAll')}
        </button>
      </div>
      {children(expanded)}
    </section>
  )
}
