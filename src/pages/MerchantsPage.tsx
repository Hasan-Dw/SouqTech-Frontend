import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, MapPin, Search, Store } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Input } from '../components/ui/input'
import { Select } from '../components/common/Form'
import { Badge } from '../components/ui/badge'
import { useMerchants } from '../lib/hooks/useCatalog'
import { formatCompact } from '../lib/utils'
import type { City } from '../types'

const CITIES: (City | 'ALL')[] = ['ALL', 'Damascus', 'Aleppo', 'Latakia', 'Homs', 'Tartus']

export function MerchantsPage() {
  const { data: merchants = [], isLoading } = useMerchants()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState<City | 'ALL'>('ALL')
  const [verifiedOnly, setVerifiedOnly] = useState(false)

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return merchants.filter((merchant) => {
      if (city !== 'ALL' && merchant.city !== city) return false
      if (verifiedOnly && !merchant.verified) return false
      if (!normalized) return true
      return [merchant.name, merchant.city, merchant.district, ...merchant.specialties]
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    })
  }, [merchants, query, city, verifiedOnly])

  return (
    <>
      <PageHero
        index="05"
        label="Merchant network"
        title={
          <>
            The sellers behind <em className="serif-accent signal-text">the offers.</em>
          </>
        }
        description="Every storefront is verified before it touches the index. Ratings come from completed orders, not self-reporting."
      />

      <section className="section-void pb-24 pt-10">
        <div className="container-st">
          <div className="mb-8 flex flex-col gap-3 border border-white/10 bg-[#0a1120]/80 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search merchants, districts, specialties…"
                className="h-11 pl-9 text-[12px]"
                aria-label="Search merchants"
              />
            </div>
            <Select
              value={city}
              onChange={(event) => setCity(event.target.value as City | 'ALL')}
              className="sm:w-44"
              aria-label="Filter by city"
            >
              {CITIES.map((entry) => (
                <option key={entry} value={entry}>
                  {entry === 'ALL' ? 'All cities' : entry}
                </option>
              ))}
            </Select>
            <button
              type="button"
              onClick={() => setVerifiedOnly(!verifiedOnly)}
              aria-pressed={verifiedOnly}
              className={`flex h-11 items-center gap-2 border px-4 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                verifiedOnly
                  ? 'border-signal/50 bg-signal/10 text-signal'
                  : 'border-white/15 text-muted hover:border-white/30 hover:text-frost'
              }`}
            >
              <BadgeCheck size={13} /> Verified only
            </button>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-56" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No merchants match."
              copy="Try a different city or clear the verified filter."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((merchant) => {
                const offers = merchant.activeOfferCount ?? 0
                return (
                  <Link
                    key={merchant.id}
                    to={`/merchants/${merchant.slug}`}
                    className="group flex h-full flex-col border border-white/10 bg-[#0a1120]/70 p-5 transition-colors hover:border-signal/35"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center border border-signal/25 bg-signal/[0.07] font-display text-[15px] font-medium text-signal">
                        {merchant.monogram}
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        {merchant.verified ? (
                          <Badge tone="signal">
                            <BadgeCheck size={10} /> Verified
                          </Badge>
                        ) : (
                          <Badge tone="muted">Unverified</Badge>
                        )}
                        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                          since {merchant.since}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-display text-[18px] font-medium leading-tight text-frost transition-colors group-hover:text-signal">
                      {merchant.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      <MapPin size={10} className="text-signal/70" />
                      {merchant.city} · {merchant.district}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {merchant.specialties.slice(0, 3).map((specialty) => (
                        <span
                          key={specialty}
                          className="border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-chrome/60"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/[0.07] pt-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <div className="font-display text-[15px] text-frost">{merchant.rating}</div>
                          <div className="micro text-muted/70">rating</div>
                        </div>
                        <div>
                          <div className="font-display text-[15px] text-frost">
                            {formatCompact(merchant.reviewCount ?? 0)}
                          </div>
                          <div className="micro text-muted/70">reviews</div>
                        </div>
                        <div>
                          <div className="font-display text-[15px] text-frost">{offers}</div>
                          <div className="micro text-muted/70">offers</div>
                        </div>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="text-muted transition-colors group-hover:text-signal"
                      />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
          <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
            {filtered.length} of {merchants.length} storefronts
          </p>
        </div>
      </section>
    </>
  )
}
