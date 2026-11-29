import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, MapPin, Search, Wrench } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Input } from '../components/ui/input'
import { Select } from '../components/common/Form'
import { Badge } from '../components/ui/badge'
import { useWorkshops } from '../lib/hooks/useCatalog'
import type { City } from '../types'

const CITIES: (City | 'ALL')[] = ['ALL', 'Damascus', 'Aleppo', 'Latakia', 'Homs', 'Tartus']

export function WorkshopsPage() {
  const { data: workshops = [], isLoading } = useWorkshops()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState<City | 'ALL'>('ALL')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return workshops.filter((workshop) => {
      if (city !== 'ALL' && workshop.city !== city) return false
      if (!normalized) return true
      return [workshop.name, workshop.city, ...workshop.services]
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    })
  }, [workshops, query, city])

  return (
    <>
      <PageHero
        index="06"
        label="Workshop network"
        title={
          <>
            Repair, <em className="serif-accent signal-text">done properly.</em>
          </>
        }
        description="Board-level repair, data recovery and honest diagnostics from workshops that publish turnaround times and stand behind their work."
      />

      <section className="section-void pb-24 pt-10">
        <div className="container-st">
          <div className="mb-8 flex flex-col gap-3 border border-white/10 bg-[#0a1120]/80 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search workshops or services…"
                className="h-11 pl-9 text-[12px]"
                aria-label="Search workshops"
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
          </div>

          {isLoading ? (
            <div className="grid gap-6 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-80" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Wrench}
              title="No workshops match."
              copy="Try a different city or service keyword."
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {filtered.map((workshop) => (
                <Link
                  key={workshop.id}
                  to={`/workshops/${workshop.slug}`}
                  className="group flex h-full flex-col border border-white/10 bg-[#0a1120]/70 transition-colors hover:border-signal/35"
                >
                  <div className="relative aspect-[16/8] overflow-hidden border-b border-white/10">
                    <img
                      src={workshop.image}
                      alt={workshop.name}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-80 transition-[transform,opacity] duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1120] via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                      <div className="flex h-11 w-11 items-center justify-center border border-signal/30 bg-[#0a1120]/90 font-display text-[13px] text-signal backdrop-blur">
                        {workshop.monogram}
                      </div>
                      {workshop.verified && (
                        <Badge tone="signal">
                          <BadgeCheck size={10} /> Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-[18px] font-medium leading-tight text-frost transition-colors group-hover:text-signal">
                      {workshop.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      <MapPin size={10} className="text-signal/70" />
                      {workshop.city}{workshop.district ? ` · ${workshop.district}` : ''}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {workshop.services
                        .filter((service) => service.isActive !== false)
                        .slice(0, 4)
                        .map((service) => (
                          <span
                            key={service.id ?? service.name}
                            className="border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-chrome/60"
                          >
                            {service.name}
                          </span>
                        ))}
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/[0.07] pt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="font-display text-[15px] text-frost">{workshop.rating}</div>
                          <div className="micro text-muted/70">rating</div>
                        </div>
                        <div>
                          <div className="font-display text-[15px] text-frost">{workshop.turnaround}</div>
                          <div className="micro text-muted/70">turnaround</div>
                        </div>
                        <div>
                          <div className="font-display text-[15px] text-frost">
                            {workshop.services.filter((service) => service.isActive !== false).length}
                          </div>
                          <div className="micro text-muted/70">services</div>
                        </div>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="text-muted transition-colors group-hover:text-signal"
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
