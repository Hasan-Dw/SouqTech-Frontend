import { Link } from 'react-router-dom'
import { ArrowUpRight, Package, PlusCircle, Tags, TrendingUp } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Skeleton } from '../../components/common/Primitives'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { useMerchantContext, merchantNav } from './context'
import { availabilityMeta, cn, formatPrice, toneDot } from '../../lib/utils'

export function MerchantDashboardPage() {
  const { offers, products, isLoading, merchant } = useMerchantContext()

  const inStock = offers.filter((offer) => offer.availability === 'IN_STOCK').length
  const avgPrice = offers.length
    ? Math.round(offers.reduce((sum, offer) => sum + offer.price, 0) / offers.length)
    : 0

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Overview"
      subtitle={merchant ? `${merchant.name} · ${merchant.status ?? 'pending'}` : 'Loading storefront…'}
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
          <span className="mono text-[11px] text-signal">MCH / 01</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Storefront health</span>
        </div>
        <h1 className="display-md text-frost">
          Good to see you, <em className="serif-accent signal-text">seller.</em>
        </h1>
        {merchant && merchant.status !== 'APPROVED' && (
          <p className="mt-3 max-w-[56ch] border border-ember/30 bg-ember/[0.06] px-4 py-3 text-[12.5px] leading-relaxed text-chrome/70">
            Your merchant application is{' '}
            <strong className="text-ember">{merchant.status?.toLowerCase() ?? 'pending'}</strong>
            {merchant.statusReason ? ` — ${merchant.statusReason}` : '.'}
            {merchant.status === 'PENDING' &&
              ' You can prepare offers now, but they only go live once an admin approves your storefront.'}
          </p>
        )}
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          Your offers are live in the index. Keep prices honest and stock current — the algorithm
          rewards accuracy.
        </p>
      </div>

      <div className="mb-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Offers', value: offers.length, icon: Tags, to: '/merchant/offers' },
          { label: 'Products quoted', value: products.length, icon: Package, to: '/merchant/products' },
          { label: 'Offers in stock', value: inStock, icon: TrendingUp, to: '/merchant/offers' },
          { label: 'Avg offer price', value: formatPrice(avgPrice), icon: ArrowUpRight, to: '/merchant/analytics' },
        ].map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="group border border-white/10 bg-[#0a1120]/70 p-5 transition-colors hover:border-signal/35"
          >
            <div className="flex items-center justify-between">
              <stat.icon size={16} className="text-signal" />
              <ArrowUpRight size={13} className="text-muted transition-colors group-hover:text-signal" />
            </div>
            <div className="mt-4 font-display text-[26px] text-frost">{stat.value}</div>
            <div className="micro mt-1 text-muted/70">{stat.label}</div>
          </Link>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 02</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Recent offers</span>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/merchant/offers">
            Manage all <ArrowUpRight size={13} />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-16" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="border border-dashed border-white/15 px-6 py-12 text-center">
          <p className="font-display text-[16px] text-chrome/70">No offers yet.</p>
          <p className="mt-1 text-[13px] text-muted">
            Pick a catalog product and set your price to appear in the index.
          </p>
          <Button asChild className="mt-5">
            <Link to="/merchant/products/new">Create an offer</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-white/[0.07] border border-white/10 bg-[#0a1120]/60">
          {offers.slice(0, 6).map((offer) => {
            const product = products.find((p) => p.id === offer.productId)
            const meta = availabilityMeta[offer.availability]
            return (
              <li key={offer.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  {product && (
                    <img
                      src={product.image}
                      alt=""
                      className="h-11 w-14 shrink-0 border border-white/10 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-display text-[14px] text-frost">
                      {product?.name ?? offer.productName ?? offer.productId}
                    </p>
                    <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                      <span className="text-signal">Offer</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} /> {meta.label}
                      </span>
                      <span>·</span>
                      <span className="capitalize">{offer.condition}</span>
                      <span>·</span>
                      <span>updated {offer.updatedAt ? new Date(offer.updatedAt).toLocaleDateString() : '—'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="mono text-[15px] text-frost">{formatPrice(offer.price)}</div>
                    <div className="micro text-muted/60">
                      {offer.status === 'inactive' ? 'inactive' : 'active'}
                    </div>
                  </div>
                  <Button asChild size="sm" variant="ghost">
                    <Link to="/merchant/offers">Edit</Link>
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="border border-white/10 bg-[#0a1120]/60 p-4">
          <Badge tone="signal">Tip</Badge>
          <p className="mt-2 text-[12px] leading-relaxed text-chrome/55">
            The lowest verified offer wins the "best price" badge. Check competitor pricing weekly.
          </p>
        </div>
        <div className="border border-white/10 bg-[#0a1120]/60 p-4">
          <Badge tone="electric">Catalog</Badge>
          <p className="mt-2 text-[12px] leading-relaxed text-chrome/55">
            You quote on canonical products — the catalog is managed centrally, offers are yours.
          </p>
        </div>
        <div className="border border-white/10 bg-[#0a1120]/60 p-4">
          <Badge tone="muted">Index position</Badge>
          <p className="mt-2 text-[12px] leading-relaxed text-chrome/55">
            You're quoting on {products.length} products across {offers.length} offers.
          </p>
        </div>
      </div>
    </DashboardShell>
  )
}
