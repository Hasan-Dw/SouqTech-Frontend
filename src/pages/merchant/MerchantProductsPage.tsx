import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { EmptyState } from '../../components/common/EmptyState'
import { Skeleton } from '../../components/common/Primitives'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { useMerchantContext, merchantNav } from './context'
import { availabilityMeta, categoryLabel, cn, formatPrice, toneDot } from '../../lib/utils'

export function MerchantProductsPage() {
  const { products, offers, isLoading } = useMerchantContext()
  const [query, setQuery] = useState('')

  const offerCount = useMemo(() => {
    const map = new Map<string, number>()
    for (const offer of offers) {
      map.set(offer.productId, (map.get(offer.productId) ?? 0) + 1)
    }
    return map
  }, [offers])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return products
    return products.filter((product) =>
      [product.name, product.brand, product.category, product.catalogCode]
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    )
  }, [products, query])

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Products"
      subtitle="Catalog products you quote in the index"
      headerExtra={
        <Button asChild size="sm">
          <Link to="/merchant/products/new">
            <PlusCircle size={13} /> New offer
          </Link>
        </Button>
      }
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 03</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Catalog</span>
        </div>
        <h1 className="display-md text-frost">
          Your <em className="serif-accent signal-text">quotations.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[13px] text-chrome/55">
          The canonical catalog is managed by SouqTech — you create offers on those products.
        </p>
        <div className="mt-4 max-w-sm">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter products…"
            className="h-10 w-full border border-white/15 bg-white/[0.03] px-4 font-mono text-[11px] text-frost outline-none placeholder:text-muted/70 focus:border-signal/70"
            aria-label="Filter products"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={PlusCircle}
          title="No products quoted yet."
          copy="Pick a catalog product and set your price to appear in the index."
          action={
            <Button asChild>
              <Link to="/merchant/products/new">Create an offer</Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Product', 'Category', 'Your offers', 'Price from', 'Status', ''].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {filtered.map((product) => {
                const meta = availabilityMeta[product.availability]
                const count = offerCount.get(product.id) ?? 0
                return (
                  <tr key={product.id} className="group transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt="" className="h-10 w-14 shrink-0 border border-white/10 object-cover" />
                        <div className="min-w-0">
                          <Link
                            to={`/products/${product.slug}`}
                            className="block truncate font-display text-[13px] text-frost hover:text-signal"
                          >
                            {product.name}
                          </Link>
                          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                            {product.catalogCode} · {product.brand}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-chrome/70">
                      {categoryLabel(product.category)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[13px] text-frost">{count}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-chrome/70">
                        <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[13px] text-frost">
                      {formatPrice(product.priceFrom)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={count > 0 ? 'signal' : 'muted'}>
                        {count > 0 ? 'Quoted' : 'Not quoted'}
                      </Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        Canonical products are managed by SouqTech · your offers are managed under Offers
      </p>
    </DashboardShell>
  )
}
