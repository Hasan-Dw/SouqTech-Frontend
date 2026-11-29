import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  once?: boolean
}

export function Reveal({ children, className, delay = 0, y = 28, once = true }: RevealProps) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-10%' }}
      transition={{ duration: 0.72, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

interface SectionHeaderProps {
  index: string
  label: string
  title: ReactNode
  description?: string
  tone?: 'dark' | 'light'
  action?: ReactNode
  className?: string
}

export function SectionHeader({
  index,
  label,
  title,
  description,
  tone = 'dark',
  action,
  className,
}: SectionHeaderProps) {
  const light = tone === 'light'
  return (
    <div className={cn('mb-12 md:mb-16', className)}>
      <Reveal>
        <div
          className={cn(
            'mb-8 flex items-center justify-between gap-6 border-b pb-5',
            light ? 'border-ink/12' : 'border-white/12',
          )}
        >
          <div className="flex items-center gap-4">
            <span className={cn('mono text-[11px]', light ? 'text-electric' : 'text-signal')}>
              {index}
            </span>
            <span className={cn('h-px w-8', light ? 'bg-ink/20' : 'bg-white/20')} />
            <span className={cn('eyebrow', light ? 'text-ink/55' : 'text-muted')}>{label}</span>
          </div>
          {action && <div className="hidden items-center gap-3 md:flex">{action}</div>}
        </div>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
        <Reveal className="lg:col-span-8">
          <h2 className={cn('display-lg text-balance', light ? 'text-ink' : 'text-frost')}>
            {title}
          </h2>
        </Reveal>
        {description && (
          <Reveal delay={0.1} className="lg:col-span-4">
            <p
              className={cn(
                'max-w-[42ch] text-[15px] leading-relaxed',
                light ? 'text-ink/60' : 'text-chrome/65',
              )}
            >
              {description}
            </p>
          </Reveal>
        )}
      </div>
    </div>
  )
}
