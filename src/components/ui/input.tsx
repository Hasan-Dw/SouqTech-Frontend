import { forwardRef, type ComponentProps } from 'react'
import { cn } from '../../lib/utils'

export const Input = forwardRef<HTMLInputElement, ComponentProps<'input'>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-12 w-full border border-white/15 bg-white/[0.03] px-4 font-mono text-[12px] tracking-[0.04em] text-frost outline-none transition-colors placeholder:text-muted/70 focus:border-signal/70 focus:bg-white/[0.05]',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'
