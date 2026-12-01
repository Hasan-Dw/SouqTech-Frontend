import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, BadgeCheck, Clock, MapPin } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useSpareParts, useWorkshopBySlug } from '../lib/hooks/useCatalog'
import { formatPrice } from '../lib/utils'

export function WorkshopDetailPage() {
  const { slug = '' } = useParams()
  const { data: workshop, isLoading, isError, error, refetch } = useWorkshopBySlug(slug)
  const services = workshop?.services ?? []
  const { data: parts = [] } = useSpareParts()

  if (isLoading) {
    return (
      <section className="section-void pb-24 pt-32">
        <div className="container-st">
          <Skeleton className="h-72 w-full" />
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

  if (!workshop) {
    return (
      <section className="section-void pb-32 pt-40">
        <div className="container-st">
          <EmptyState
            icon={MapPin}
            title="Workshop not found."
            copy="This workshop isn't listed on the network."
            action={
              <Button asChild>
                <Link to="/workshops">All workshops</Link>
              </Button>
            }
          />
        </div>
      </section>
    )
  }

  const grouped = services.length
    ? [{ category: 'Services', items: services }]
    : []
  const workshopParts = parts.filter((part) => part.category !== 'Mechanical').slice(0, 4)

  return (
    <>
      <PageHero
        index="06 / Workshop"
        label={`${workshop.city} · ${workshop.turnaround}`}
        title={
          <>
            {workshop.name}{' '}
            <em className="serif-accent signal-text">
              {workshop.verified ? 'verified bench.' : 'unverified.'}
            </em>
          </>
        }
        description="Services, turnaround commitments and the parts this workshop actually stocks and trusts."
        compact
      >
        <div className="flex flex-wrap items-center gap-2">
          {workshop.verified && (
            <Badge tone="signal">
              <BadgeCheck size={10} /> Verified workshop
            </Badge>
          )}
          <Badge tone="electric">{workshop.rating} rating</Badge>
          
          <Badge tone="muted">
            <Clock size={9} className="mr-1" />
            {workshop.turnaround}
          </Badge>
        </div>
      </PageHero>

      <section className="section-void pb-24 pt-10">
        <div className="container-st">
          <Link
            to="/workshops"
            className="mb-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-signal"
          >
            <ArrowLeft size={13} /> All workshops
          </Link>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-4">
              <div className="relative aspect-[4/3] overflow-hidden border border-white/10">
                <img src={workshop.image} alt={workshop.name} className="h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1120]/80 to-transparent" />
                <div className="absolute bottom-4 left-4 flex h-12 w-12 items-center justify-center border border-signal/30 bg-[#0a1120]/90 font-display text-[15px] text-signal backdrop-blur">
                  {workshop.monogram}
                </div>
              </div>

              <div className="border border-white/10 bg-[#0a1120]/80 p-5">
                <span className="eyebrow text-muted">Location</span>
                <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-chrome/70">
                  <MapPin size={12} className="text-signal/70" />
                  {workshop.city}{workshop.district ? ` · ${workshop.district}` : ''}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  Drop-off and courier intake available. Call ahead for board-level jobs — benches are
                  booked in order.
                </p>
              </div>

              <div className="border border-white/10 bg-[#0a1120]/80 p-5">
                <span className="eyebrow text-muted">Capabilities</span>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {workshop.services
                    .filter((service) => service.isActive !== false)
                    .map((service) => (
                      <Badge key={service.id ?? service.name} tone="electric">
                        {service.name}
                      </Badge>
                    ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="mb-4 flex items-center justify-between">
                <span className="eyebrow text-muted">Service menu · {services.length} items</span>
                <span className="micro text-muted/60">live service menu</span>
              </div>
              <div className="space-y-6">
                {grouped.map((group) => (
                  <div key={group.category}>
                    <div className="mb-2 flex items-center gap-3">
                      <span className="mono text-[10px] text-signal">{group.category}</span>
                      <span className="h-px flex-1 bg-white/10" />
                      <span className="micro text-muted/60">{group.items.length}</span>
                    </div>
                    <ul className="divide-y divide-white/[0.07] border border-white/10 bg-[#0a1120]/60">
                      {group.items.map((service) => (
                        <li key={service.id ?? service.name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
                          <div className="min-w-0">
                            <h3 className="font-display text-[15px] font-medium text-frost">
                              {service.name}
                            </h3>
                            <p className="mt-0.5 max-w-[60ch] text-[12px] leading-relaxed text-chrome/50">
                              {service.description}
                            </p>
                            {service.turnaround && (
                              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                                <span>{service.turnaround}</span>
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="mono text-[16px] font-medium text-frost">
                              {service.price != null ? formatPrice(service.price) : 'Quote'}
                            </div>
                            <div className="micro text-muted/60">{service.price != null ? 'price' : 'on request'}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {workshopParts.length > 0 && (
                <div className="mt-8">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="mono text-[10px] text-signal">Parts</span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {workshopParts.map((part) => (
                      <Link
                        key={part.id}
                        to="/spare-parts"
                        className="group flex items-center justify-between gap-3 border border-white/[0.08] bg-white/[0.02] p-3 transition-colors hover:border-signal/30"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-display text-[12px] text-chrome/85 group-hover:text-frost">
                            {part.name}
                          </p>
                          <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                            {part.category}
                          </p>
                        </div>
                        <span className="mono text-[11px] text-frost">{formatPrice(part.priceFrom)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
