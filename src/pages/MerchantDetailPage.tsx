import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, BadgeCheck, Clock, Mail, MapPin, Phone, Store } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useMerchantBySlug, useMerchantDetails, useMerchantOffers } from '../lib/hooks/useCatalog'
import { availabilityMeta, cn, formatPrice, toneDot } from '../lib/utils'

export function MerchantDetailPage() {
  const { slug = '' } = useParams()
  const { data: merchant, isLoading, isError, error, refetch } = useMerchantBySlug(slug)
  const { data: details } = useMerchantDetails(merchant?.id)
  const { data: offers = [], isLoading: offersLoading } = useMerchantOffers(merchant?.id)

  if (isLoading) {
    return (
      <section className="section-void pb-24 pt-32">
        <div className="container-st grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-64 lg:col-span-4" />
          <Skeleton className="h-96 lg:col-span-8" />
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

  if (!merchant) {
    return (
      <section className="section-void pb-32 pt-40">
        <div className="container-st">
          <EmptyState
            icon={Store}
            title="Merchant not found."
            copy="This storefront isn't on the network — check the slug or browse the directory."
            action={
              <Button asChild>
                <Link to="/merchants">All merchants</Link>
              </Button>
            }
          />
        </div>
      </section>
    )
  }

  return (
    <>
      <PageHero
        index="05 / Storefront"
        label={`${merchant.city} · est. ${merchant.since}`}
        title={
          <>
            {merchant.name}{' '}
            <em className="serif-accent signal-text">
              {merchant.verified ? 'verified.' : 'unverified.'}
            </em>
          </>
        }
        description={details?.description ?? `${merchant.name} is a ${merchant.city} storefront on the SouqTech network.`}
        compact
      >
        <div className="flex flex-wrap items-center gap-2">
          {merchant.verified ? (
            <Badge tone="signal">
              <BadgeCheck size={10} /> Verified merchant
            </Badge>
          ) : (
            <Badge tone="muted">Awaiting verification</Badge>
          )}
          <Badge tone="electric">{merchant.rating} rating</Badge>
          <Badge tone="muted">{merchant.reviewCount} reviews</Badge>
          <Badge tone="muted">{merchant.responseTime} response</Badge>
        </div>
      </PageHero>

      <section className="section-void pb-24 pt-10">
        <div className="container-st">
          <Link
            to="/merchants"
            className="mb-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-signal"
          >
            <ArrowLeft size={13} /> All merchants
          </Link>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Profile card */}
            <div className="space-y-5 lg:col-span-4">
              <div className="border border-white/10 bg-[#0a1120]/80 p-6">
                <div className="mb-5 flex h-16 w-16 items-center justify-center border border-signal/25 bg-signal/[0.07] font-display text-[20px] font-medium text-signal">
                  {merchant.monogram}
                </div>
                <h2 className="font-display text-xl text-frost">{merchant.name}</h2>
                <p className="mt-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  <MapPin size={11} className="text-signal/70" />
                  {merchant.district}, {merchant.city}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-5">
                  <div>
                    <div className="font-display text-lg text-frost">{merchant.rating}</div>
                    <div className="micro text-muted/70">Rating</div>
                  </div>
                  <div>
                    <div className="font-display text-lg text-frost">{merchant.reviewCount}</div>
                    <div className="micro text-muted/70">Reviews</div>
                  </div>
                  <div>
                    <div className="font-display text-lg text-frost">{merchant.since}</div>
                    <div className="micro text-muted/70">Since</div>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  {[
                    { icon: Clock, label: 'Response time', value: merchant.responseTime },
                    ...(details
                      ? [
                          { icon: Phone, label: 'Phone', value: details.phone },
                          { icon: Mail, label: 'Email', value: details.email },
                        ].filter((row) => row.value)
                      : []),
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 border border-white/[0.07] bg-white/[0.02] px-3 py-2.5"
                    >
                      <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                        <row.icon size={11} className="text-signal/70" /> {row.label}
                      </span>
                      <span className="text-right font-mono text-[10px] text-chrome/75">{row.value}</span>
                    </div>
                  ))}
                </div>

                {details && (
                  <p className="mt-4 text-[11px] leading-relaxed text-muted">{details.address}</p>
                )}
              </div>

              <div className="border border-white/10 bg-[#0a1120]/80 p-5">
                <span className="eyebrow text-muted">Specialties</span>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {merchant.specialties.map((specialty) => (
                    <Badge key={specialty} tone="electric">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Offers */}
            <div className="lg:col-span-8">
              <div className="mb-4 flex items-center justify-between">
                <span className="eyebrow text-muted">Live offers · {offers.length}</span>
                <span className="micro text-muted/60">sorted by price</span>
              </div>
              {offersLoading ? (
                <div className="space-y-2">
                  {[0, 1, 2].map((row) => (
                    <Skeleton key={row} className="h-20" />
                  ))}
                </div>
              ) : offers.length === 0 ? (
                <div className="border border-dashed border-white/15 px-5 py-10 text-center">
                  <p className="font-display text-[15px] text-chrome/70">No active offers.</p>
                  <p className="mt-1 text-[12px] text-muted">
                    This merchant hasn't listed anything in the current index window.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-white/[0.07] border border-white/10 bg-[#0a1120]/60">
                  {offers.map(({ offer }) => {
                    const productName = offer.productName
                    const productSlug = offer.productSlug
                    const meta = availabilityMeta[offer.availability]
                    const isBest = offer.id === offers[0]?.offer.id
                    return (
                      <li
                        key={offer.id}
                        className={cn(
                          'grid gap-4 px-4 py-4 sm:grid-cols-[1.4fr_auto_auto] sm:items-center',
                          isBest && 'bg-signal/[0.04]',
                        )}
                      >
                        <div className="flex items-center gap-3">

                          <div className="min-w-0">
                            {productSlug ? (
                              <Link
                                to={`/products/${productSlug}`}
                                className="block truncate font-display text-[14px] text-frost hover:text-signal"
                              >
                                {productName ?? 'Catalog item'}
                              </Link>
                            ) : (
                              <span className="font-display text-[14px] text-frost">{productName ?? 'Catalog item'}</span>
                            )}
                            <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                              <span className={cn('inline-flex items-center gap-1.5', meta.tone === 'signal' ? 'text-signal' : meta.tone === 'ember' ? 'text-ember' : 'text-muted')}>
                                <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} />
                                {meta.label}
                              </span>
                              {offer.deliveryDays != null && (
                                <>
                                  <span>·</span>
                                  <span>{offer.deliveryDays === 0 ? 'Pickup today' : `${offer.deliveryDays}d`}</span>
                                </>
                              )}
                              {offer.warrantyMonths != null && (
                                <>
                                  <span>·</span>
                                  <span>{offer.warrantyMonths}mo warranty</span>
                                </>
                              )}
                            </div>
                            {offer.note && (
                              <p className="mt-0.5 truncate text-[11px] text-chrome/50">{offer.note}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-left sm:text-right">
                          <div className="mono text-[16px] font-medium text-frost">
                            {formatPrice(offer.price)}
                          </div>
                          <div className="micro text-muted/60">
                            {isBest ? 'best offer' : `updated ${offer.updatedAt}`}
                          </div>
                        </div>
                        {productSlug && (
                          <Button asChild size="sm" variant={isBest ? 'primary' : 'ghost'}>
                            <Link to={`/products/${productSlug}`}>View</Link>
                          </Button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="border border-white/10 bg-[#0a1120]/70 p-5">
                  <span className="eyebrow text-muted">Verification</span>
                  <p className="mt-2 text-[12px] leading-relaxed text-chrome/55">
                    {merchant.verified
                      ? 'Business registration and physical premises verified by the SouqTech team. Offers carry the verified badge only while stock claims stay accurate.'
                      : 'This storefront is listed but has not completed verification. Treat offers with extra care and prefer verified merchants for high-value purchases.'}
                  </p>
                </div>
                <div className="border border-white/10 bg-[#0a1120]/70 p-5">
                  <span className="eyebrow text-muted">Report this merchant</span>
                  <p className="mt-2 text-[12px] leading-relaxed text-chrome/55">
                    Price wrong? Item not as described?{' '}
                    <Link to="/contact" className="text-signal hover:underline">
                      Report it
                    </Link>{' '}
                    — verified reports move the needle faster than reviews.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
