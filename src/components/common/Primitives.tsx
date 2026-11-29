import { cn } from '../../lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.015]',
        className,
      )}
      aria-hidden="true"
    />
  )
}

export function DataNote({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em]',
        tone === 'light' ? 'text-ink/45' : 'text-muted',
      )}
    >
      <span className="h-1 w-1 rounded-full bg-ember" />
      Live data
    </span>
  )
}
