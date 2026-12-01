import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { ProductCard } from '../components/common/ProductCard'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { CompareButton, FavoriteButton } from '../components/common/ProductActions'
import {
  useAllProducts,
  useOffers,
  useProductBySlug,
} from '../lib/hooks/useCatalog'
import {
  availabilityMeta,
  categoryLabel,
  cn,
  formatPrice,
  toneClasses,
  toneDot,
} from '../lib/utils'


export function ProductDetailPage() {
  const { slug = '' } = useParams()
  const { data: product, isLoading, isError, error, refetch } = useProductBySlug(slug)
  const { data: offers = [], isLoading: offersLoading } = useOffers(product?.id ?? '')
  const { data: allProducts = [] } = useAllProducts()

  const related = useMemo(
    () =>
      product
        ? allProducts.filter((entry) => entry.category === product.category && entry.id !== product.id).slice(0, 4)
        : [],
    [allProducts, product],
  )

  if (isLoading) {
    return (
      <section className="section-void pb-24 pt-32">
        <div className="container-st grid gap-8 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </section>
    )
  }

  if (isError) {
    return (
      <section className="section-void pb-32 pt-40">
        <div className="container-st">
          <EmptyState
            icon={AlertTriangle}
            title="Could not load this page."
            copy={error instanceof Error ? error.message : 'The request failed.'}
            action={
              <Button variant="ghost" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        </div>
      </section>
    )
  }

  if (!product) {
    return (
      <section className="section-void pb-32 pt-40">
        <div className="container-st">
          <EmptyState
            icon={ArrowLeft}
            title="Product not found."
            copy="This slug doesn't exist in the catalog — it may have been delisted or the link is stale."
            action={
              <Button asChild>
                <Link to="/products">Back to marketplace</Link>
              </Button>
            }
          />
        </div>
      </section>
    )
  }

  const availability = availabilityMeta[product.availability]
  const sortedOffers = [...offers].sort((a, b) => a.offer.price - b.offer.price)
  const lowest = sortedOffers[0]?.offer

  return (
    <>
      <PageHero
        index="02 / PDP"
        label={categoryLabel(product.category)}
        title={
          <>
            {product.name.split('(')[0].trim()}{' '}
            <em className="serif-accent signal-text">
              {product.name.includes('(') ? product.name.slice(product.name.indexOf('(')) : ''}
            </em>
          </>
        }
        description={product.summary}
        compact
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="signal">{product.brand}</Badge>
          <Badge tone={availability.tone}>
            <span className={cn('h-1 w-1 rounded-full', toneDot[availability.tone])} />
            {availability.label}
          </Badge>
          {product.badge && <Badge tone="ember">{product.badge}</Badge>}
          <span className="mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {product.catalogCode} · released {product.released}
          </span>
        </div>
      </PageHero>

      <section className="section-void pb-10">
        <div className="container-st">
          <Link
            to="/products"
            className="mb-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-signal"
          >
            <ArrowLeft size={13} /> All products
          </Link>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Visual + specs */}
            <div className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden border border-white/10 bg-deep"
              >
                <div className="aspect-[4/3]">
                  <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1322]/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <span className="mono text-[10px] uppercase tracking-[0.12em] text-white/60">
                    {product.catalogCode}
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-[10px] text-white/70">
                    <Star size={11} className="text-ember" fill="currentColor" />
                    {product.rating} · {product.reviews} reviews
                  </span>
                </div>
              </motion.div>

              <div className="mt-6 border border-white/10 bg-[#0a1120]/70 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="eyebrow text-muted">Specifications</span>
                  <span className="micro text-muted/60">{product.specs.length} entries</span>
                </div>
                <dl className="divide-y divide-white/[0.07]">
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        {spec.label}
                      </dt>
                      <dd className="text-right font-display text-[13px] text-frost">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Offers + price */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <div className="micro mb-2 text-muted">Lowest verified offer</div>
                  <div className="mono text-[2.6rem] font-medium leading-none text-frost">
                    {formatPrice(product.priceFrom)}
                  </div>
                  <div className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    <span>{product.merchantCount} merchants quoting</span>
                    <span className="h-1 w-1 rounded-full bg-white/20" />
                    <span>updated {lowest?.updatedAt ?? 'recently'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <FavoriteButton productId={product.id} showLabel />
                  <CompareButton productId={product.id} comparisonGroup={product.comparisonGroup ?? product.category} showLabel />
                </div>
              </div>

              {/* Offers table */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="eyebrow text-muted">Merchant offers</span>
                  <span className="micro text-muted/60">sorted by price</span>
                </div>
                {offersLoading ? (
                  <div className="space-y-2">
                    {[0, 1, 2].map((row) => (
                      <Skeleton key={row} className="h-16" />
                    ))}
                  </div>
                ) : offers.length === 0 ? (
                  <div className="border border-dashed border-white/15 px-5 py-8 text-center">
                    <p className="font-display text-[15px] text-chrome/70">No live offers right now.</p>
                    <p className="mt-1 text-[12px] text-muted">
                      Check back soon or ask a merchant to quote this item.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-white/[0.07] border border-white/10 bg-[#0a1120]/60">
                    {sortedOffers.map(({ offer, merchant }) => {
                      const meta = availabilityMeta[offer.availability]
                      return (
                        <li
                          key={offer.id}
                          className={cn(
                            'grid gap-3 px-4 py-4 sm:grid-cols-[1.4fr_1fr_auto] sm:items-center',
                            offer.id === lowest?.id && 'bg-signal/[0.04]',
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/12 bg-white/[0.03] font-display text-[11px] text-signal">
                              {merchant.monogram}
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/merchants/${merchant.slug}`}
                                className="block truncate font-display text-[14px] text-frost transition-colors hover:text-signal"
                              >
                                {merchant.name}
                              </Link>
                              <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                                <span className="flex items-center gap-1">
                                  <MapPin size={9} /> {merchant.city}
                                </span>
                                {merchant.verified && (
                                  <span className="flex items-center gap-1 text-signal/80">
                                    <BadgeCheck size={9} /> Verified
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-chrome/60">
                            <span className="flex items-center gap-1.5">
                              <Truck size={11} className="text-signal/70" />
                              {offer.quantity != null ? `${offer.quantity} in stock` : 'Stock on request'}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <ShieldCheck size={11} className="text-ember/80" />
                              {offer.condition === 'new' ? 'New' : offer.condition === 'used' ? 'Used' : 'Refurbished'}
                            </span>
                            <span className={cn('inline-flex items-center gap-1.5', toneClasses[meta.tone].split(' ')[0])}>
                              <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} />
                              {meta.label}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <div className="text-right">
                              <div className="mono text-[15px] font-medium text-frost">
                                {formatPrice(offer.price)}
                              </div>
                              <div className="micro text-muted/60">
                                {offer.id === lowest?.id ? 'best price' : `+${formatPrice(offer.price - lowest!.price)}`}
                              </div>
                            </div>
                            <Button asChild size="sm" variant={offer.id === lowest?.id ? 'primary' : 'ghost'}>
                              <Link to={`/merchants/${merchant.slug}`} aria-label={`View ${merchant.name}`}>
                                <ArrowUpRight size={13} />
                              </Link>
                            </Button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
                {offers[0]?.offer.note && (
                  <p className="mt-3 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/70">
                    <Clock size={10} /> {offers[0].offer.note}
                  </p>
                )}
              </div>

            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-void border-t border-white/10 pb-24 pt-14">
          <div className="container-st">
            <div className="mb-8 flex items-end justify-between gap-6">
              <div>
                <div className="mb-3 flex items-center gap-4">
                  <span className="mono text-[11px] text-signal">02.1</span>
                  <span className="h-px w-8 bg-white/20" />
                  <span className="eyebrow text-muted">Same index</span>
                </div>
                <h2 className="display-md text-frost">
                  Also in <em className="serif-accent signal-text">{categoryLabel(product.category)}.</em>
                </h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to={`/products?category=${product.category}`}>
                  View all <ArrowUpRight size={13} />
                </Link>
              </Button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {related.map((entry, index) => (
                <ProductCard key={entry.id} product={entry} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
