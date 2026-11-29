import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { DataNote } from './Primitives'
import { cn } from '../../lib/utils'

interface PageHeroProps {
  index: string
  label: string
  title: ReactNode
  description?: string
  children?: ReactNode
  className?: string
  compact?: boolean
}

export function PageHero({
  index,
  label,
  title,
  description,
  children,
  className,
  compact = false,
}: PageHeroProps) {
  return (
    <section className={cn('section-void noise relative overflow-hidden', compact ? 'pb-10 pt-28' : 'pb-14 pt-32 md:pb-20 md:pt-40', className)}>
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full opacity-50 blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(49,92,255,0.28), transparent 65%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-0 h-[300px] w-[480px] rounded-full opacity-30 blur-[110px]"
        style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.2), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 grid-dark opacity-30" aria-hidden="true" />

      <div className="container-st relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 flex items-center justify-between gap-6 border-b border-white/10 pb-5"
        >
          <div className="flex items-center gap-4">
            <span className="mono text-[11px] text-signal">{index}</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="eyebrow text-muted">{label}</span>
          </div>
          <DataNote />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className={cn('display-lg text-frost', compact && 'text-[clamp(2.2rem,4.5vw,4rem)]')}
        >
          {title}
        </motion.h1>

        {description && (
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-[56ch] text-[15px] leading-relaxed text-chrome/60"
          >
            {description}
          </motion.p>
        )}

        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  )
}
