import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  copy?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, copy, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center border border-white/12 bg-white/[0.03]">
        <Icon size={20} className="text-muted" />
      </div>
      <p className="font-display text-lg text-frost">{title}</p>
      {copy && <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">{copy}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
