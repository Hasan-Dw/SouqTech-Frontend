import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Skeleton } from '../../components/common/Primitives'
import { merchantNav, useMerchantContext } from './context'
import { availabilityMeta, cn, formatPrice, toneDot } from '../../lib/utils'

export function MerchantAnalyticsPage() {
  const { offers, products, isLoading } = useMerchantContext()

  const inStock = offers.filter((offer) => offer.availability === 'IN_STOCK').length
  const avgPrice = offers.length
    ? Math.round(offers.reduce((sum, offer) => sum + offer.price, 0) / offers.length)
    : 0
  const lowest = offers.length ? Math.min(...offers.map((offer) => offer.price)) : 0
  const topOffer = offers.reduce<(typeof offers)[number] | null>(
    (best, offer) => (best === null || offer.price < best.price ? offer : best),
    null,
  )
  const topProduct = topOffer
    ? products.find((product) => product.id === topOffer.productId)
    : undefined

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Analytics"
      subtitle="Your storefront at a glance"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 08</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Performance</span>
        </div>
        <h1 className="display-md text-frost">
          How you're <em className="serif-accent signal-text">performing.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          Live figures from your offers — the index rewards accurate prices and current stock.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Live offers', value: offers.length, note: 'published' },
              { label: 'In stock', value: inStock, note: `${offers.length - inStock} unavailable` },
              { label: 'Avg offer price', value: formatPrice(avgPrice), note: 'across offers' },
              { label: 'Lowest price', value: formatPrice(lowest), note: 'your best position' },
            ].map((stat) => (
              <div key={stat.label} className="border border-white/10 bg-[#0a1120]/70 p-5">
                <div className="micro text-muted/70">{stat.label}</div>
                <div className="mt-2 font-display text-[26px] text-frost">{stat.value}</div>
                <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/60">
                  {stat.note}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="border border-white/10 bg-[#0a1120]/80 p-5 lg:col-span-8">
              <span className="eyebrow text-muted">Your offers</span>
              {offers.length === 0 ? (
                <p className="mt-4 text-[13px] text-muted">No offers yet — create one to get indexed.</p>
              ) : (
                <ul className="mt-4 divide-y divide-white/[0.07]">
                  {offers.slice(0, 8).map((offer) => {
                    const product = products.find((p) => p.id === offer.productId)
                    const meta = availabilityMeta[offer.availability]
                    return (
                      <li key={offer.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="truncate font-display text-[13px] text-frost">
                            {product?.name ?? offer.productName ?? offer.productId}
                          </p>
                          <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-chrome/70">
                            <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} /> {meta.label}
                            <span>·</span>
                            <span className="capitalize">{offer.condition}</span>
                          </span>
                        </div>
                        <span className="mono text-[13px] text-signal">{formatPrice(offer.price)}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="space-y-4 lg:col-span-4">
              <div className="border border-white/10 bg-[#0a1120]/80 p-5">
                <span className="eyebrow text-muted">Best price offer</span>
                {topOffer ? (
                  <div className="mt-3">
                    <p className="font-display text-[14px] text-frost">
                      {topProduct?.name ?? topOffer.productName ?? topOffer.productId}
                    </p>
                    <p className="mt-1 font-mono text-[12px] text-signal">
                      {formatPrice(topOffer.price)}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-[12px] text-muted">No offers yet.</p>
                )}
              </div>
              <div className="border border-white/10 bg-[#0a1120]/80 p-5">
                <span className="eyebrow text-muted">Coverage</span>
                <div className="mt-3 space-y-2">
                  {[
                    ['Products quoted', products.length],
                    ['Live offers', offers.length],
                    ['Offers in stock', inStock],
                  ].map(([label, value]) => (
                    <div key={label as string} className="flex items-center justify-between">
                      <span className="text-[12px] text-chrome/60">{label}</span>
                      <span className="mono text-[13px] text-frost">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border border-white/10 bg-[#0a1120]/80 p-5">
                <span className="eyebrow text-muted">Next step</span>
                <p className="mt-2 text-[12px] leading-relaxed text-chrome/55">
                  The lowest verified offer wins the "best price" position — check competitor
                  pricing weekly and keep stock accurate.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}
