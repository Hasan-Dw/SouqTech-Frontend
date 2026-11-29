import { forwardRef, type ComponentProps, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

interface SelectProps extends ComponentProps<'select'> {
  label?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, children, ...props }, ref) => (
    <label className="block">
      {label && (
        <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
          {label}
        </span>
      )}
      <span className="relative block">
        <select
          ref={ref}
          className={cn(
            'h-11 w-full appearance-none border border-white/15 bg-white/[0.03] px-4 pr-10 font-mono text-[11px] tracking-[0.04em] text-frost outline-none transition-colors focus:border-signal/70',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />
      </span>
    </label>
  ),
)
Select.displayName = 'Select'

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      {children}
      <span className="mt-1.5 block min-h-[14px] font-mono text-[9px] uppercase tracking-[0.08em]">
        {error ? (
          <span className="text-ember">{error}</span>
        ) : hint ? (
          <span className="text-muted/60">{hint}</span>
        ) : null}
      </span>
    </label>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  hint?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 border border-white/12 bg-white/[0.02] px-4 py-3.5 text-left transition-colors hover:border-white/25"
    >
      <span>
        <span className="block font-display text-[13px] text-frost">{label}</span>
        {hint && <span className="mt-0.5 block text-[11px] text-muted">{hint}</span>}
      </span>
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full border transition-colors',
          checked ? 'border-signal/60 bg-signal/25' : 'border-white/15 bg-white/[0.04]',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-3.5 w-3.5 rounded-full transition-all',
            checked ? 'left-[18px] bg-signal' : 'left-0.5 bg-muted',
          )}
        />
      </span>
    </button>
  )
}
