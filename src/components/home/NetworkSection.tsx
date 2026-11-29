import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  MapPin,
  Star,
  Wrench,
} from 'lucide-react'
import { useMerchants, useWorkshops } from '../../lib/hooks/useCatalog'
import { cn } from '../../lib/utils'
import type { City } from '../../types'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { DataNote } from '../common/Primitives'
import { SectionHeader } from '../common/SectionHeader'

const cities: Array<City | 'All'> = ['All', 'Damascus', 'Aleppo', 'Latakia', 'Homs', 'Tartus']

const cityNodes: Array<{ city: City; x: number; y: number }> = [
  { city: 'Aleppo', x: 62, y: 22 },
  { city: 'Latakia', x: 24, y: 34 },
  { city: 'Homs', x: 40, y: 58 },
  { city: 'Tartus', x: 22, y: 66 },
  { city: 'Damascus', x: 56, y: 76 },
]

function NetworkMap({
  activeCity,
  onSelect,
}: {
  activeCity: City | 'All'
  onSelect: (city: City | 'All') => void
}) {
  return (
    <div className="relative h-full min-h-[330px] overflow-hidden border border-white/12 bg-[#070c16] p-4">
      <div className="pointer-events-none absolute inset-0 grid-dark opacity-50" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(60% 50% at 55% 60%, rgba(49,92,255,0.18), transparent 70%), radial-gradient(40% 40% at 25% 30%, rgba(0,229,255,0.14), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between">
        <span className="eyebrow text-chrome/70">Coverage map</span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-signal">
          <span className="h-1 w-1 rounded-full bg-signal pulse-dot" /> 05 cities
        </span>
      </div>

      <svg
        viewBox="0 0 100 100"
        className="absolute inset-x-4 bottom-20 top-12 h-[calc(100%-8rem)] w-[calc(100%-2rem)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="map-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#315CFF" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {[
          [62, 22, 24, 34],
          [24, 34, 40, 58],
          [40, 58, 22, 66],
          [40, 58, 56, 76],
          [62, 22, 56, 76],
        ].map(([x1, y1, x2, y2], index) => (
          <line
            key={index}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="url(#map-line)"
            strokeWidth="0.35"
            strokeDasharray="1.5 1.5"
          />
        ))}
        {cityNodes.map((node) => {
          const active = activeCity === node.city || activeCity === 'All'
          return (
            <g key={node.city}>
              <circle
                cx={node.x}
                cy={node.y}
                r={active ? 2.2 : 1.4}
                fill={active ? '#00E5FF' : 'rgba(201,208,217,0.35)'}
              />
              <circle
                cx={node.x}
                cy={node.y}
                r={active ? 4.6 : 3}
                fill="none"
                stroke={active ? 'rgba(0,229,255,0.35)' : 'rgba(201,208,217,0.12)'}
                strokeWidth="0.25"
              />
            </g>
          )
        })}
      </svg>

      <div className="absolute inset-x-4 bottom-4">
        <div className="flex flex-wrap gap-1.5">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onSelect(city)}
              aria-pressed={activeCity === city}
              className={cn(
                'border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] transition-colors',
                activeCity === city
                  ? 'border-signal/50 bg-signal/10 text-signal'
                  : 'border-white/12 bg-white/[0.03] text-muted hover:border-white/25 hover:text-chrome',
              )}
            >
              {city}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
          <span className="micro text-muted/60">34.8021°N / 38.9968°E</span>
          <span className="micro text-signal/70">Live network</span>
        </div>
      </div>
    </div>
  )
}

export function NetworkSection() {
  const [activeCity, setActiveCity] = useState<City | 'All'>('All')
  const { data: merchants = [] } = useMerchants()
  const { data: workshops = [] } = useWorkshops()

  const visible = activeCity === 'All' ? merchants : merchants.filter((merchant) => merchant.city === activeCity)

  return (
    <section
      id="network"
      data-telemetry
      className="section-chrome py-20 md:py-28 lg:py-32"
      aria-labelledby="network-title"
    >
      <div className="pointer-events-none absolute inset-0 grid-light opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute right-[-2%] top-10 select-none font-display text-[20vw] leading-none text-ink/[0.04]"
        aria-hidden="true"
      >
        05
      </div>

      <div className="container-st relative z-10">
        <SectionHeader
          index="05"
          label="The network"
          tone="light"
          title={
            <span id="network-title">
              Verified hands. <em className="serif-accent text-electric">Real</em> addresses.
            </span>
          }
          description="SouqTech is not a warehouse. It is a map of the people who actually stock, build and repair technology across Syria — with the record to prove it."
          action={
            <>
              <DataNote tone="light" />
              <Button asChild variant="ghostLight" size="sm">
                <Link to="/merchants">
                  All merchants <ArrowUpRight size={13} />
                </Link>
              </Button>
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <NetworkMap activeCity={activeCity} onSelect={setActiveCity} />
          </div>

          <div className="lg:col-span-8">
            <div className="border border-ink/10 bg-white/65 backdrop-blur-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-4 py-3">
                <span className="eyebrow text-ink/50">Merchant directory</span>
                <span className="mono text-[9px] uppercase tracking-[0.1em] text-ink/40">
                  {visible.length} shown · {activeCity}
                </span>
              </div>

              <ul className="divide-y divide-ink/[0.07]">
                {visible.map((merchant, index) => (
                  <motion.li
                    key={merchant.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-5%' }}
                    transition={{ delay: index * 0.04, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      to={`/merchants/${merchant.slug}`}
                      className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3.5 transition-colors hover:bg-ink/[0.025]"
                    >
                      <span className="flex h-10 w-10 items-center justify-center border border-ink/12 bg-white/70 font-mono text-[10px] tracking-[0.04em] text-ink/60 transition-colors group-hover:border-electric/30 group-hover:bg-electric/[0.06] group-hover:text-electric">
                        {merchant.monogram}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-[14px] font-medium text-ink">
                            {merchant.name}
                          </span>
                          {merchant.verified ? (
                            <BadgeCheck size={12} className="text-electric" />
                          ) : (
                            <Badge tone="paper" className="px-1.5 py-0.5 text-[7px]">
                              Pending
                            </Badge>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink/45">
                            <MapPin size={9} /> {merchant.district}, {merchant.city}
                          </span>
                          <span className="hidden font-mono text-[9px] uppercase tracking-[0.08em] text-ink/35 sm:inline">
                            {merchant.specialties.slice(0, 2).join(' · ')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="hidden text-right sm:block">
                          <div className="flex items-center justify-end gap-1 font-mono text-[10px] text-ink/70">
                            <Star size={10} className="fill-ember text-ember" />
                            {merchant.rating}
                          </div>
                          <div className="micro mt-0.5 text-ink/35">{merchant.reviewCount} reviews</div>
                        </div>
                        <ArrowUpRight
                          size={15}
                          className="shrink-0 text-ink/30 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-electric"
                        />
                      </div>
                    </Link>
                  </motion.li>
                ))}
              </ul>

              {visible.length === 0 && (
                <div className="px-4 py-12 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-ink/40">
                  No merchants in this city yet.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 px-4 py-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink/40">
                  <Clock size={11} className="text-electric" /> Median response under 4 hours
                </span>
                <span className="micro text-ink/35">Verified within 30 days</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-ink/12 pb-4">
            <div className="flex items-center gap-3">
              <Wrench size={14} className="text-electric" />
              <h3 className="font-display text-[1.35rem] font-medium tracking-[-0.025em] text-ink">
                Workshops & repair
              </h3>
            </div>
            <Button asChild variant="ghostLight" size="sm">
              <Link to="/workshops">
                All workshops <ArrowUpRight size={12} />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {workshops.map((workshop, index) => (
              <motion.article
                key={workshop.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ delay: index * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="group relative overflow-hidden border border-ink/12 bg-white/55"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={workshop.image}
                    alt={`${workshop.name} workshop bench`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080d19]/85 via-[#080d19]/10 to-transparent" />
                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="micro text-signal">{workshop.city}</span>
                        {workshop.verified && <BadgeCheck size={11} className="text-signal" />}
                      </div>
                      <h4 className="mt-1 font-display text-[1.05rem] font-medium leading-tight text-white">
                        {workshop.name}
                      </h4>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center border border-white/20 bg-black/30 font-mono text-[9px] text-white/80 backdrop-blur-sm">
                      {workshop.monogram}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {workshop.services.slice(0, 2).map((service) => (
                      <span
                        key={service.id ?? service.name}
                        className="border border-ink/10 bg-white/60 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-ink/50"
                      >
                        {service.name}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-ink/8 pt-3">
                    <span className="flex items-center gap-1 font-mono text-[9px] text-ink/55">
                      <Clock size={10} /> {workshop.turnaround}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-[10px] text-ink/70">
                      <Star size={10} className="fill-ember text-ember" /> {workshop.rating}
                    </span>
                  </div>
                </div>
                <Link
                  to={`/workshops/${workshop.slug}`}
                  className="absolute inset-0"
                  aria-label={`View ${workshop.name}`}
                />
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
