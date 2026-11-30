import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowUpRight,
  BadgeCheck,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { useFeaturedProducts, useOffers, usePriceHistory } from '../../lib/hooks/useCatalog'
import {
  availabilityMeta,
  cn,
  formatPrice,
  toneDot,
} from '../../lib/utils'
import type { OfferWithMerchant, PricePoint } from '../../types'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { DataNote } from '../common/Primitives'
import { SectionHeader } from '../common/SectionHeader'

const ranges = [30, 90, 180] as const
type Range = (typeof ranges)[number]

function PriceTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ value?: number; payload?: PricePoint }>
}) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  if (!point) return null
  return (
    <div className="border border-ink/15 bg-[#0a1120] px-3 py-2 shadow-xl">
      <div className="micro text-muted">{point.label}</div>
      <div className="mono mt-1 text-[13px] text-frost">{formatPrice(point.price)}</div>
    </div>
  )
}

function OfferRow({
  entry,
  lowest,
  highest,
  selected,
  onSelect,
}: {
  entry: OfferWithMerchant
  lowest: number
  highest: number
  selected: boolean
  onSelect: () => void
}) {
  const { offer, merchant } = entry
  const availability = availabilityMeta[offer.availability]
  const premium = highest === lowest ? 0 : (offer.price - lowest) / (highest - lowest)
  const best = offer.price === lowest

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'group relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-ink/8 px-4 py-4 text-left transition-colors last:border-b-0',
        selected ? 'bg-electric/[0.055]' : 'hover:bg-ink/[0.025]',
      )}
    >
      {selected && (
        <motion.span
          layoutId="selected-offer-rule"
          className="absolute bottom-0 left-0 top-0 w-[3px] bg-electric"
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        />
      )}

      <span
        className={cn(
          'flex h-10 w-10 items-center justify-center border font-mono text-[10px] tracking-[0.04em]',
          selected
            ? 'border-electric/30 bg-electric/10 text-electric'
            : 'border-ink/12 bg-white/50 text-ink/55',
        )}
      >
        {merchant.monogram}
      </span>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-[14px] font-medium text-ink">{merchant.name}</span>
          {merchant.verified && <BadgeCheck size={12} className="text-electric" />}
          {best && <Badge tone="ember" className="px-1.5 py-0.5 text-[8px]">Best</Badge>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink/45">
            <MapPin size={9} /> {merchant.city}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink/45">
            <span className={cn('h-1 w-1 rounded-full', toneDot[availability.tone])} />
            {availability.label}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink/45">
            <Truck size={9} /> {offer.deliveryDays === 0 ? 'Same day' : `${offer.deliveryDays}d`}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink/45">
            <ShieldCheck size={9} /> {offer.warrantyMonths}mo
          </span>
        </div>
        <div className="mt-2 flex h-1 w-full max-w-[190px] overflow-hidden bg-ink/8">
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: `${Math.max(3, premium * 100)}%` }}
            className={cn('price-bar h-full', best ? 'bg-signal' : 'bg-electric/60')}
          />
        </div>
      </div>

      <div className="text-right">
        <div className="mono text-[1.15rem] font-medium leading-none text-ink">
          {formatPrice(offer.price)}
        </div>
        <div
          className={cn(
            'mono mt-1.5 text-[9px] uppercase tracking-[0.08em]',
            best ? 'text-signal' : 'text-ember',
          )}
        >
          {best ? 'Lowest' : `+${formatPrice(offer.price - lowest)}`}
        </div>
      </div>
    </button>
  )
}

export function CompareSection() {
  const [range, setRange] = useState<Range>(90)
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null)
  const { data: featured = [] } = useFeaturedProducts()
  const product = featured.find((entry) => entry.priceFrom != null) ?? featured[0]
  const { data: offers = [] } = useOffers(product?.id ?? '')
  const { data: history = [], isFetching } = usePriceHistory(product?.id ?? '', range)

  const lowest = offers[0]?.offer.price ?? product?.priceFrom ?? 0
  const highest = offers[offers.length - 1]?.offer.price ?? lowest
  const spread = highest - lowest
  const spreadPercent = lowest > 0 ? (spread / lowest) * 100 : 0
  const selected = offers.find((entry) => entry.offer.id === selectedOfferId) ?? offers[0]

  return (
    <section
      id="compare"
      data-telemetry
      className="section-paper py-20 md:py-28 lg:py-32"
      aria-labelledby="compare-title"
    >
      <div className="pointer-events-none absolute inset-0 grid-light opacity-50" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-[-6%] top-24 select-none font-display text-[24vw] leading-none text-ink/[0.03]"
        aria-hidden="true"
      >
        03
      </div>

      <div className="container-st relative z-10">
        <SectionHeader
          index="03"
          label="Price intelligence"
          tone="light"
          title={
            <span id="compare-title">
              One machine. <em className="serif-accent text-electric">Every</em> offer.
            </span>
          }
          description="The same laptop, six merchants, six prices. SouqTech shows the spread, the warranty and the delivery reality — so the cheapest offer is never the only thing you see."
          action={
            <>
              <DataNote tone="light" />
              <Button asChild variant="ghostLight" size="sm">
                <Link to="/compare">
                  Compare anything <ArrowUpRight size={13} />
                </Link>
              </Button>
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden border border-ink/10 bg-[#080d19] p-2">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#050912]">
                <img
                  src={product?.image ?? '/media/hero-laptop.jpg'}
                  alt={product?.name ?? 'Featured product'}
                  className="hero-device-mask h-full w-full object-cover opacity-95 mix-blend-screen"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080d19] via-transparent to-transparent" />
                <div className="absolute left-3 top-3 flex gap-2">
                  <Badge tone="ember">Price focus</Badge>
                  <Badge tone="signal">Live index</Badge>
                </div>
                <span className="absolute bottom-3 right-3 micro text-white/45">
                  {product?.catalogCode ?? '—'}
                </span>
              </div>

              <div className="p-5 text-frost">
                {product && (
                  <div className="flex items-center gap-2">
                    <span className="mono text-[10px] uppercase tracking-[0.16em] text-signal">
                      {product.brand}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-white/20" />
                    <span className="micro text-muted">{product.released}</span>
                  </div>
                )}
                <h3 className="mt-2 font-display text-[1.6rem] font-medium leading-[1.05] tracking-[-0.03em]">
                  {product?.name ?? 'Featured product'}
                </h3>
                <p className="mt-2 text-[12px] leading-relaxed text-chrome/55">
                  {product?.summary}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/10 py-4">
                  <div>
                    <div className="micro text-muted">Lowest</div>
                    <div className="mono mt-1 text-[1.15rem] leading-none text-frost">
                      {formatPrice(lowest)}
                    </div>
                  </div>
                  <div>
                    <div className="micro text-muted">Spread</div>
                    <div className="mono mt-1 text-[1.15rem] leading-none text-ember">
                      {formatPrice(spread)}
                    </div>
                  </div>
                  <div>
                    <div className="micro text-muted">Merchants</div>
                    <div className="mono mt-1 text-[1.15rem] leading-none text-frost">
                      {offers.length}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {product?.specs.map((spec) => (
                    <span
                      key={spec.label}
                      className="border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.07em] text-chrome/60"
                    >
                      {spec.value}
                    </span>
                  ))}
                </div>

                {selected && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="micro text-muted">Selected offer</span>
                      <span className="micro text-muted/60">{selected.offer.updatedAt}</span>
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-[15px] text-frost">
                            {selected.merchant.name}
                          </span>
                          {selected.merchant.verified && (
                            <BadgeCheck size={12} className="text-signal" />
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-2 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                          <span>{selected.merchant.city}</span>
                          <span>·</span>
                          <span>{selected.merchant.responseTime} response</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="mono text-[1.2rem] leading-none text-frost">
                          {formatPrice(selected.offer.price)}
                        </div>
                        <div className="mono mt-1 text-[9px] uppercase tracking-[0.08em] text-signal">
                          {availabilityMeta[selected.offer.availability].label}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button asChild size="sm">
                        <Link to={`/merchants/${selected.merchant.slug}`}>
                          View merchant <ArrowUpRight size={12} />
                        </Link>
                      </Button>
                      <Button asChild variant="ghost" size="sm">
                        <Link to="/contact">Request quote</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="border border-ink/10 bg-white/60 p-4 backdrop-blur-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="eyebrow text-ink/45">Price signal</span>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="mono text-[1.6rem] leading-none text-ink">
                      {formatPrice(lowest)}
                    </span>
                    <span className="mono text-[10px] uppercase tracking-[0.1em] text-signal">
                      lowest verified
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 border border-ink/12 bg-white/60 p-0.5">
                  {ranges.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRange(value)}
                      aria-pressed={range === value}
                      className={cn(
                        'px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.08em] transition-colors',
                        range === value
                          ? 'bg-ink text-white'
                          : 'text-ink/45 hover:text-ink',
                      )}
                    >
                      {value}d
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 h-[210px] w-full">
                {history.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="price-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#315CFF" stopOpacity={0.22} />
                          <stop offset="100%" stopColor="#315CFF" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="2 5"
                        stroke="rgba(10,16,32,0.08)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: 'rgba(10,16,32,0.4)', fontSize: 9, fontFamily: 'JetBrains Mono Variable' }}
                        axisLine={false}
                        tickLine={false}
                        interval={Math.max(1, Math.floor(history.length / 4))}
                      />
                      <YAxis hide domain={['dataMin - 40', 'dataMax + 40']} />
                      <Tooltip content={<PriceTooltip />} />
                      {lowest > 0 && (
                        <ReferenceLine y={lowest} stroke="#FF9D42" strokeDasharray="4 4" />
                      )}
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke="#315CFF"
                        strokeWidth={2}
                        fill="url(#price-fill)"
                        dot={false}
                        activeDot={{ r: 4, fill: '#315CFF', stroke: '#fff', strokeWidth: 2 }}
                        animationDuration={900}
                        isAnimationActive={!isFetching}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full animate-pulse bg-ink/[0.04]" />
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
                <span className="micro text-ink/40">Lowest verified offer · 180-day window</span>
                <span className="micro text-ember/80">-8.4% over 90 days</span>
              </div>
            </div>

            <div className="border border-ink/10 bg-white/55 backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
                <span className="eyebrow text-ink/50">Merchant offers</span>
                <span className="mono text-[9px] uppercase tracking-[0.1em] text-ink/40">
                  {offers.length} offers · sorted by price
                </span>
              </div>
              <div>
                {offers.map((entry) => (
                  <OfferRow
                    key={entry.offer.id}
                    entry={entry}
                    lowest={lowest}
                    highest={highest}
                    selected={selected?.offer.id === entry.offer.id}
                    onSelect={() => setSelectedOfferId(entry.offer.id)}
                  />
                ))}
                {offers.length === 0 && (
                  <div className="px-4 py-10 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-ink/40">
                    Loading offers…
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 px-4 py-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink/40">
                  <ShieldCheck size={11} className="text-electric" />
                  Prices verified within 24h
                </span>
                <span className="micro text-ink/35">Spread {spreadPercent.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
