import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.14em]',
  {
    variants: {
      tone: {
        signal: 'border-signal/30 bg-signal/10 text-signal',
        electric: 'border-electric/35 bg-electric/10 text-[#7f9cff]',
        ember: 'border-ember/35 bg-ember/10 text-ember',
        muted: 'border-white/15 bg-white/5 text-muted',
        ink: 'border-ink/15 bg-ink/[0.04] text-ink/70',
        paper: 'border-ink/15 bg-white/60 text-ink/70',
      },
    },
    defaultVariants: { tone: 'muted' },
  },
)

interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />
}
