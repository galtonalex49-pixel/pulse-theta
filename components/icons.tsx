interface IconProps {
  size?: number
  className?: string
}

export function MaskedIcon({ src, size = 18, className }: IconProps & { src: string }) {
  const mask = `url('${src}')`
  return (
    <span
      className={`inline-block shrink-0 bg-current ${className ?? ''}`}
      style={{
        width: size,
        height: size,
        maskImage: mask,
        maskPosition: 'center',
        maskRepeat: 'no-repeat',
        maskSize: 'contain',
        WebkitMaskImage: mask,
        WebkitMaskPosition: 'center',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskSize: 'contain',
      }}
      aria-hidden="true"
    />
  )
}

export function TicketArtworkIcon({ size = 18, className }: IconProps) {
  return <MaskedIcon src="/images/ticket-icon.png" size={size} className={className} />
}

export function DualTicketIcon({ size = 18, className }: IconProps) {
  return <TicketArtworkIcon size={size} className={className} />
}

export function LocationPin({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className ?? ''}`} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 1.8c-4.3 0-7.8 3.4-7.8 7.7 0 5.5 6.6 11.7 7.1 12.2.4.4 1 .4 1.4 0 .5-.5 7.1-6.7 7.1-12.2 0-4.3-3.5-7.7-7.8-7.7Zm0 4.7a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"
      />
    </svg>
  )
}

export function FlagBadge({ code, size = 22 }: { code: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--home-muted)] p-px"
      style={{ width: size, height: size, boxSizing: 'border-box' }}
    >
      <span className="block size-full overflow-hidden rounded-full bg-[#222]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://flagcdn.com/${code}.svg`} alt="" width={size} height={size} className="h-full w-full object-cover" />
      </span>
    </span>
  )
}

export function HomeNavIcon({ active }: { active: boolean }) {
  if (!active) return <MaskedIcon src="/icons/home-outline.png" size={24} className="text-[var(--home-sub)]" />
  return (
    <span className="relative inline-block size-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/home-active.png" alt="" width={24} height={24} className="absolute inset-0 size-6" draggable={false} />
      <MaskedIcon src="/icons/home-sparkle.png" size={24} className="absolute inset-0 text-white" />
    </span>
  )
}

export function TicketsNavIcon({ active }: { active: boolean }) {
  if (!active) return <TicketArtworkIcon size={22} className="text-[#9E9EA8]" />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/icons/tickets-active.png" alt="" width={22} height={22} className="size-[22px] object-contain" draggable={false} />
  )
}

export function AppleWalletBadge({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/apple-wallet.jpeg"
      alt="Add to Apple Wallet"
      className={className}
      draggable={false}
    />
  )
}
