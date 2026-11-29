import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, GitCompareArrows, X } from 'lucide-react'
import { useProductsByIds } from '../../lib/hooks/useCatalog'
import { formatPrice } from '../../lib/utils'
import { useMarketStore } from '../../store/useMarketStore'
import { Button } from '../ui/button'

export function CompareTray() {
  const compare = useMarketStore((state) => state.compare)
  const toggleCompare = useMarketStore((state) => state.toggleCompare)
  const clearCompare = useMarketStore((state) => state.clearCompare)
  const { data: products = [] } = useProductsByIds(compare)

  return (
    <AnimatePresence>
      {compare.length > 0 && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-5xl border border-white/15 bg-[#0a1120]/92 p-3 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:inset-x-6 sm:bottom-5"
          role="region"
          aria-label="Comparison queue"
        >
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 border-r border-white/10 pr-3 sm:flex">
              <GitCompareArrows size={15} className="text-signal" />
              <span className="mono text-[10px] uppercase tracking-[0.12em] text-chrome/70">
                Compare / {compare.length}
              </span>
            </div>

            <div className="hidden flex-1 items-center gap-2 md:flex">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="group relative flex items-center gap-2 border border-white/10 bg-white/[0.03] p-1 pr-2"
                >
                  <img src={product.image} alt="" className="h-8 w-10 object-cover" />
                  <span className="max-w-[120px] truncate font-mono text-[9px] uppercase tracking-[0.06em] text-chrome/70">
                    {product.shortName}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(product.id)}
                    className="text-muted transition-colors hover:text-ember"
                    aria-label={`Remove ${product.name} from comparison`}
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
              {products.length < compare.length && (
                <span className="micro text-muted">Loading offers…</span>
              )}
            </div>

            <div className="flex flex-1 items-center gap-2 md:hidden">
              <span className="mono text-[10px] uppercase tracking-[0.12em] text-chrome/70">
                {compare.length} queued
              </span>
              <span className="micro text-muted">
                {products[0] ? formatPrice(products[0].priceFrom) : ''}
              </span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-frost sm:block"
              >
                Clear
              </button>
              <Button asChild size="sm">
                <Link to="/compare">
                  Compare now <ArrowRight size={13} />
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
