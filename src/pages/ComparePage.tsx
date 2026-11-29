import { Link } from 'react-router-dom'
import { GitCompareArrows, Scale, Trash2 } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { ProductCard } from '../components/common/ProductCard'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useOffersForProducts, useProductsByIds } from '../lib/hooks/useCatalog'
import { availabilityMeta, categoryLabel, cn, formatPrice, toneDot } from '../lib/utils'
import { useMarketStore } from '../store/useMarketStore'
import type { Product } from '../types'

function specValue(product: Product, label: string) {
  return product.specs.find((spec) => spec.label.toLowerCase() === label.toLowerCase())?.value ?? '—'
}

export function ComparePage() {
  const compare = useMarketStore((state) => state.compare)
  const toggleCompare = useMarketStore((state) => state.toggleCompare)
  const clearCompare = useMarketStore((state) => state.clearCompare)
  const { data: products = [], isLoading } = useProductsByIds(compare)
  const offerQueries = useOffersForProducts(compare)
  const offersByProduct = new Map(
    compare.map((id, i) => [id, offerQueries[i]?.data ?? []] as const),
  )

  const specLabels = Array.from(
    new Set(products.flatMap((product) => product.specs.map((spec) => spec.label))),
  )

  const priced = products.map((p) => p.priceFrom).filter((v): v is number => v != null)
  const bestPrice = priced.length ? Math.min(...priced) : Infinity

  return (
    <>
      <PageHero
        index="03"
        label="Price index"
        title={
          <>
            Compare like a <em className="serif-accent signal-text">pro.</em>
          </>
        }
        description="Side-by-side specs, availability and the merchant offers behind every price. Up to four products — remove anything that doesn't belong."
      >
        <div className="flex items-center gap-3">
          <Badge tone="signal">{compare.length} / 4 queued</Badge>
          {compare.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCompare}>
              <Trash2 size={13} /> Clear all
            </Button>
          )}
        </div>
      </PageHero>

      <section className="section-void pb-24 pt-12">
        <div className="container-st">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-14" />
              ))}
            </div>
          ) : products.length < 2 ? (
            <EmptyState
              icon={Scale}
              title={products.length === 1 ? 'One product is not a comparison.' : 'Nothing queued yet.'}
              copy="Add at least two products from the marketplace or any product card to build a side-by-side index."
              action={
                <Button asChild>
                  <Link to="/products">Browse the marketplace</Link>
                </Button>
              }
            />
          ) : (
            <>
              {new Set(products.map((p) => p.comparisonGroup ?? p.category)).size > 1 && (
                <p className="mb-6 border border-ember/30 bg-ember/[0.07] px-4 py-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ember">
                  Mixed comparison groups detected — remove products until only one category remains.
                </p>
              )}
              {/* Mobile cards */}
              <div className="mb-8 grid gap-5 md:hidden">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto border border-white/10 bg-[#0a1120]/60 md:block">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="w-44 px-5 py-4 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                        Attribute
                      </th>
                      {products.map((product) => (
                        <th key={product.id} className="px-5 py-4 align-top">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-signal">
                                {product.brand}
                              </div>
                              <Link
                                to={`/products/${product.slug}`}
                                className="font-display text-[15px] font-medium leading-tight text-frost hover:text-signal"
                              >
                                {product.name}
                              </Link>
                              <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                                {product.catalogCode}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleCompare(product.id)}
                              className="text-muted transition-colors hover:text-ember"
                              aria-label={`Remove ${product.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.07]">
                    <tr className="bg-signal/[0.03]">
                      <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        Lowest offer
                      </td>
                      {products.map((product) => (
                        <td key={product.id} className="px-5 py-3.5">
                          <div
                            className={cn(
                              'mono text-[17px] font-medium',
                              product.priceFrom === bestPrice ? 'text-signal' : 'text-frost',
                            )}
                          >
                            {formatPrice(product.priceFrom)}
                          </div>
                          {product.priceFrom === bestPrice && (
                            <span className="micro text-signal/80">best in set</span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        Merchants
                      </td>
                      {products.map((product) => (
                        <td key={product.id} className="px-5 py-3.5 font-mono text-[12px] text-chrome/80">
                          {product.merchantCount}
                        </td>
                      ))}
                    </tr>
                    {specLabels.map((label) => (
                      <tr key={label}>
                        <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                          {label}
                        </td>
                        {products.map((product) => (
                          <td key={product.id} className="px-5 py-3.5 text-[13px] text-chrome/80">
                            {specValue(product, label)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        Availability
                      </td>
                      {products.map((product) => {
                        const meta = availabilityMeta[product.availability]
                        return (
                          <td key={product.id} className="px-5 py-3.5">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-chrome/70">
                              <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} />
                              {meta.label}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        Rating
                      </td>
                      {products.map((product) => (
                        <td key={product.id} className="px-5 py-3.5 font-mono text-[12px] text-chrome/80">
                          {product.rating} / 5 · {product.reviews}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        Category
                      </td>
                      {products.map((product) => (
                        <td key={product.id} className="px-5 py-3.5 text-[13px] text-chrome/80">
                          {categoryLabel(product.category)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        Best merchant offer
                      </td>
                      {products.map((product) => {
                        const best = (offersByProduct.get(product.id) ?? [])
                          .slice()
                          .sort((a, b) => a.offer.price - b.offer.price)[0]
                        return (
                          <td key={product.id} className="px-5 py-3.5">
                            {best ? (
                              <div>
                                <Link
                                  to={`/merchants/${best.merchant.slug}`}
                                  className="text-[13px] text-signal hover:underline"
                                >
                                  {best.merchant.name}
                                </Link>
                                <div className="font-mono text-[10px] text-muted">
                                  {formatPrice(best.offer.price)} · {best.offer.condition}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[12px] text-muted">No offers</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5" />
                      {products.map((product) => (
                        <td key={product.id} className="px-5 py-4">
                          <Button asChild size="sm" variant="ghost">
                            <Link to={`/products/${product.slug}`}>
                              <GitCompareArrows size={12} /> Open product
                            </Link>
                          </Button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-4 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
                <Scale size={11} className="text-signal" />
                Comparison state persists in your browser · live marketplace data
              </p>
            </>
          )}
        </div>
      </section>
    </>
  )
}
