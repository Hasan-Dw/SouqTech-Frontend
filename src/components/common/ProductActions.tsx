import { useState } from 'react'
import { motion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { GitCompareArrows, Heart } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useMarketStore } from '../../store/useMarketStore'
import { useAuthStore } from '../../store/useAuthStore'
import { useProductsByIds } from '../../lib/hooks/useCatalog'

interface ToggleProps {
  productId: string
  comparisonGroup?: string
  className?: string
  tone?: 'dark' | 'light'
  showLabel?: boolean
}

export function FavoriteButton({
  productId,
  className,
  tone = 'dark',
  showLabel = false,
}: ToggleProps) {
  const active = useMarketStore((state) => state.favorites.includes(productId))
  const toggle = useMarketStore((state) => state.toggleFavorite)
  const token = useAuthStore((state) => state.token)
  const navigate = useNavigate()
  const [error, setError] = useState(false)

  return (
    <span className="relative inline-flex">
      <motion.button
        type="button"
        whileTap={{ scale: 0.82 }}
        whileHover={{ scale: 1.06 }}
        onClick={async (event) => {
          event.preventDefault()
          event.stopPropagation()
          if (!token) {
            navigate('/login')
            return
          }
          try {
            await toggle(productId)
            setError(false)
          } catch {
            setError(true)
            setTimeout(() => setError(false), 2500)
          }
        }}
        aria-pressed={active}
        aria-label={active ? 'Remove from favourites' : 'Save to favourites'}
        className={cn(
          'inline-flex h-9 items-center justify-center gap-2 border px-2.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors',
          active
            ? 'border-ember/40 bg-ember/10 text-ember'
            : tone === 'light'
              ? 'border-ink/15 bg-white/50 text-ink/55 hover:border-ink/30 hover:text-ink'
              : 'border-white/15 bg-white/[0.04] text-muted hover:border-white/30 hover:text-frost',
          className,
        )}
      >
        <Heart size={13} strokeWidth={1.7} fill={active ? 'currentColor' : 'none'} />
        {showLabel && <span>{active ? 'Saved' : 'Save'}</span>}
      </motion.button>
      {error && (
        <span className="absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap border border-ember/40 bg-[#0a1120] px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ember">
          Could not update favourites
        </span>
      )}
    </span>
  )
}

export function CompareButton({
  productId,
  comparisonGroup,
  className,
  tone = 'dark',
  showLabel = false,
}: ToggleProps) {
  const compare = useMarketStore((state) => state.compare)
  const active = compare.includes(productId)
  const toggle = useMarketStore((state) => state.toggleCompare)
  const { data: queued = [] } = useProductsByIds(compare)
  const [blocked, setBlocked] = useState(false)

  const groupOf = (p: { comparisonGroup?: string; category: string }) =>
    p.comparisonGroup ?? p.category

  return (
    <span className="relative inline-flex">
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          if (!active && queued.length > 0 && comparisonGroup) {
            const existing = groupOf(queued[0])
            if (existing && comparisonGroup !== existing) {
              setBlocked(true)
              setTimeout(() => setBlocked(false), 3000)
              return
            }
          }
          toggle(productId)
        }}
        aria-pressed={active}
        aria-label={active ? 'Remove from comparison' : 'Add to comparison'}
        title={
          blocked ? 'Only products from the same comparison group can be compared' : undefined
        }
        className={cn(
          'inline-flex h-9 items-center justify-center gap-2 border px-2.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors',
          active
            ? 'border-signal/40 bg-signal/10 text-signal'
            : tone === 'light'
              ? 'border-ink/15 bg-white/50 text-ink/55 hover:border-ink/30 hover:text-ink'
              : 'border-white/15 bg-white/[0.04] text-muted hover:border-white/30 hover:text-frost',
          className,
        )}
      >
        <GitCompareArrows size={13} strokeWidth={1.7} />
        {showLabel && <span>{active ? 'Queued' : 'Compare'}</span>}
      </motion.button>
      {blocked && (
        <span className="absolute -top-9 left-1/2 z-20 w-44 -translate-x-1/2 border border-ember/40 bg-[#0a1120] px-2 py-1.5 text-center font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-ember">
          Incompatible category — compare same-type products only
        </span>
      )}
    </span>
  )
}
