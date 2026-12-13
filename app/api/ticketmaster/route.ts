import { NextRequest, NextResponse } from 'next/server'
import type { TMEvent } from '@/lib/types'

const API_KEY = process.env.TICKETMASTER_API_KEY ?? 'aWpvxbqxgzbG5rQjYA9Yz7IfEmgJM7zf'
const ENDPOINT = 'https://app.ticketmaster.com/discovery/v2/events.json'

interface TMImage {
  ratio?: string
  width: number
  url: string
}

function pickImage(images: TMImage[] = []): string | null {
  if (images.length === 0) return null
  const wide = images
    .filter((i) => i.ratio === '16_9' && i.width >= 1024 && !i.url.endsWith('_SOURCE'))
    .sort((a, b) => a.width - b.width)
  if (wide[0]) return wide[0].url
  const sorted = [...images].sort((a, b) => b.width - a.width)
  return sorted.find((i) => !i.url.endsWith('_SOURCE'))?.url ?? sorted[0].url
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(e: any): TMEvent {
  const venue = e._embedded?.venues?.[0]
  const cls = e.classifications?.[0]
  const start = e.dates?.start
  const dateTime = start?.localDate
    ? `${start.localDate}T${(start.localTime ?? '19:00:00').slice(0, 5)}`
    : null
  const lat = venue?.location?.latitude ? parseFloat(venue.location.latitude) : null
  const lng = venue?.location?.longitude ? parseFloat(venue.location.longitude) : null
  const countryCode = venue?.country?.countryCode ?? ''
  const state = ['US', 'CA'].includes(countryCode.toUpperCase())
    ? venue?.state?.stateCode ?? venue?.state?.name ?? ''
    : venue?.state?.name ?? ''
  return {
    id: e.id,
    name: e.name,
    image: pickImage(e.images),
    dateTime,
    venue: venue?.name ?? '',
    city: venue?.city?.name ?? '',
    state,
    countryCode,
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null,
    genre: cls?.genre?.name && cls.genre.name !== 'Undefined' ? cls.genre.name : (cls?.segment?.name ?? 'Event'),
    segment: cls?.segment?.name ?? '',
    onSaleStart: e.sales?.public?.startDateTime ?? null,
    saleStatus: e.dates?.status?.code ?? 'onsale',
    seatMapUrl: e.seatmap?.staticUrl ?? null,
    seatMapSections: Array.isArray(e.seatmap?.sections)
      ? e.seatmap.sections
          .map((section: { name?: unknown; label?: unknown; type?: unknown }) => ({
            label: String(section.label ?? section.name ?? '').trim(),
            type: /ga|general|standing|pit|lawn|floor/i.test(String(section.type ?? section.label ?? section.name ?? ''))
              ? 'general_admission' as const
              : 'reserved' as const,
          }))
          .filter((section: { label: string }) => section.label.length > 0)
      : [],
    url: e.url ?? '',
    promoter: e.promoter?.name ?? e.promoters?.[0]?.name ?? '',
    venueLocation: [venue?.address?.line1, venue?.city?.name, state, countryCode].filter(Boolean).join(', '),
  }
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams
  const requestedSize = Number(sp.get('size') ?? 50)
  const params = new URLSearchParams({
    apikey: API_KEY,
    size: String(Number.isFinite(requestedSize) ? Math.min(200, Math.max(1, Math.floor(requestedSize))) : 50),
    sort: sp.get('sort') ?? 'date,asc',
    page: '0',
  })
  for (const key of ['city', 'countryCode', 'keyword', 'includeTBA', 'includeTBD']) {
    const value = sp.get(key)
    if (value) params.set(key, value)
  }

  try {
    // Ticketmaster responses can exceed Next.js' 2 MB data-cache limit.
    // The client already caches requests with SWR, so avoid server-side caching here.
    const firstResponse = await fetch(`${ENDPOINT}?${params.toString()}`, { cache: 'no-store' })
    if (!firstResponse.ok) {
      return NextResponse.json({ events: [], error: `Ticketmaster responded with ${firstResponse.status}` }, { status: 200 })
    }

    const firstPage = await firstResponse.json()
    const rawEvents = [...(firstPage._embedded?.events ?? [])]
    const totalPages = Math.max(1, Number(firstPage.page?.totalPages) || 1)

    for (let page = 1; page < totalPages; page += 1) {
      const pageParams = new URLSearchParams(params)
      pageParams.set('page', String(page))
      const pageResponse = await fetch(`${ENDPOINT}?${pageParams.toString()}`, { cache: 'no-store' })
      if (!pageResponse.ok) break
      const pagePayload = await pageResponse.json()
      rawEvents.push(...(pagePayload._embedded?.events ?? []))
    }

    const events: TMEvent[] = rawEvents
      .map(normalize)
      .sort((a, b) => {
        if (!a.dateTime) return b.dateTime ? 1 : 0
        if (!b.dateTime) return -1
        return a.dateTime.localeCompare(b.dateTime)
      })
    return NextResponse.json({ events })
  } catch {
    return NextResponse.json({ events: [], error: 'Unable to reach Ticketmaster' }, { status: 200 })
  }
}
