import { useId } from 'react'
import { cn } from '../../lib/utils'

export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn('h-9 w-9', className)}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${id}-edge`} x1="8" y1="8" x2="56" y2="56">
          <stop stopColor="#00E5FF" />
          <stop offset="0.55" stopColor="#315CFF" />
          <stop offset="1" stopColor="#7A5CFF" />
        </linearGradient>
      </defs>
      <rect x="17" y="17" width="30" height="30" stroke={`url(#${id}-edge)`} strokeWidth="1.6" />
      <rect
        x="17"
        y="17"
        width="30"
        height="30"
        stroke={`url(#${id}-edge)`}
        strokeWidth="1.6"
        transform="rotate(45 32 32)"
      />
      <circle cx="32" cy="32" r="4.6" fill="#FF9D42" />
      <circle cx="32" cy="32" r="8.6" stroke="rgba(231,241,255,0.2)" strokeWidth="1" />
      <path d="M32 4v8M32 52v8M4 32h8M52 32h8" stroke="#00E5FF" strokeWidth="1.4" />
    </svg>
  )
}

export function LogoLockup({
  compact = false,
  className,
}: {
  compact?: boolean
  className?: string
}) {
  return (
    <span className={cn('flex items-center gap-3', className)}>
      <LogoMark className={compact ? 'h-8 w-8' : 'h-9 w-9'} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-semibold tracking-[0.16em] text-frost">
          SOUQ<span className="text-signal">TECH</span>
        </span>
        {!compact && (
          <span className="mt-1 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.22em] text-muted">
            <span className="h-1 w-1 rounded-full bg-ember" />
            Market intelligence
          </span>
        )}
      </span>
    </span>
  )
}
