/* Brand mark: the maritime signal flag "M" (Mike), a white saltire on blue, for Mathias. */
export function FlagMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="3" fill="#1f4fa8" />
      <path d="M3 3 21 21M21 3 3 21" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="butt" />
    </svg>
  )
}
