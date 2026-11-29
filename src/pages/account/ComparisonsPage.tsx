import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, GitCompareArrows } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { EmptyState } from '../../components/common/EmptyState'
import { Skeleton } from '../../components/common/Primitives'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { customerNav } from './AccountPage'
import { useProductsByIds } from '../../lib/hooks/useCatalog'
import { useComparisons, useSaveComparison } from '../../lib/hooks/useApi'
import { useMarketStore } from '../../store/useMarketStore'
import { formatPrice } from '../../lib/utils'

export function ComparisonsPage() {
  const compare = useMarketStore((state) => state.compare)
  const toggleCompare = useMarketStore((state) => state.toggleCompare)
  const { data: products = [], isLoading } = useProductsByIds(compare)
  const { data: saved = [] } = useComparisons()
  const saveComparison = useSaveComparison()
  const [name, setName] = useState('')
  const [savedMsg, setSavedMsg] = useState(false)

  const canSave = compare.length >= 2 && !saveComparison.isPending

  return (
    <DashboardShell
      nav={customerNav}
      eyebrow="Customer account"
      title="Comparisons"
      subtitle={`${compare.length} product${compare.length === 1 ? '' : 's'} queued`}
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <span className="mono text-[11px] text-signal">AC / 05</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="eyebrow text-muted">Side by side</span>
          </div>
          <h1 className="display-md text-frost">
            Comparison <em className="serif-accent signal-text">queue.</em>
          </h1>
        </div>
        {compare.length >= 2 && (
          <Button asChild>
            <Link to="/compare">
              Open full comparison <ArrowRight size={14} />
            </Link>
          </Button>
        )}
      </div>

      {canSave && (
        <div className="mb-8 flex flex-wrap items-center gap-3 border border-white/10 bg-[#0a1120]/70 p-4">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Name this comparison (optional)"
            className="h-10 max-w-xs text-[12px]"
          />
          <Button
            size="sm"
            disabled={saveComparison.isPending}
            onClick={async () => {
              await saveComparison.mutateAsync({ productIds: compare, name: name || undefined })
              setSavedMsg(true)
              setTimeout(() => setSavedMsg(false), 2500)
            }}
          >
            <Check size={13} /> {savedMsg ? 'Saved' : 'Save comparison'}
          </Button>
          {saveComparison.isError && (
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ember">
              {saveComparison.error instanceof Error ? saveComparison.error.message : 'Save failed'}
            </span>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={GitCompareArrows}
          title="Queue is empty."
          copy="Use the compare button on any product to line up specs, prices and merchant offers."
          action={
            <Button asChild>
              <Link to="/products">Browse products</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col gap-4 border border-white/10 bg-[#0a1120]/70 p-4 sm:flex-row sm:items-center"
            >
              <img
                src={product.image}
                alt=""
                className="h-20 w-28 shrink-0 border border-white/10 object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span className="border border-signal/25 bg-signal/[0.06] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-signal">
                    {product.brand}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                    {product.catalogCode}
                  </span>
                </div>
                <Link
                  to={`/products/${product.slug}`}
                  className="font-display text-[16px] font-medium text-frost hover:text-signal"
                >
                  {product.name}
                </Link>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-muted">
                  <span>{product.merchantCount} merchants</span>
                  <span>{product.specs.length} specs tracked</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="micro text-muted">From</div>
                  <div className="mono text-lg text-frost">{formatPrice(product.priceFrom)}</div>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/products/${product.slug}`}>Open</Link>
                </Button>
                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ember"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          <p className="pt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
            Up to 4 products · same comparison group only · queue persists locally
          </p>
        </div>
      )}

      {saved.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 font-display text-[18px] text-frost">Saved comparisons</h2>
          <div className="space-y-2">
            {saved.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between border border-white/10 bg-[#0a1120]/60 px-4 py-3"
              >
                <div>
                  <div className="font-display text-[14px] text-frost">
                    {entry.name ?? `Comparison · ${entry.products.length} products`}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                    {entry.products.map((p) => p.name).join(' vs ')}
                  </div>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/compare?ids=${entry.products.map((p) => p.id).join(',')}`}>
                    Open <ArrowRight size={12} />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  )
}
