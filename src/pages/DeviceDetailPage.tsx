import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ArrowUpRight } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { StatusPill } from '../components/common/StatusPill'
import { useDeviceBySlug, useDevices, useSpareParts } from '../lib/hooks/useCatalog'
import { cn, formatPrice } from '../lib/utils'
import { compatibilityMeta, toneClasses, toneDot } from '../lib/utils'

export function DeviceDetailPage() {
  const { slug = '' } = useParams()
  const { data: device, isLoading, isError, error, refetch } = useDeviceBySlug(slug)
  const { data: devices = [] } = useDevices()
  const { data: parts = [] } = useSpareParts()

  const related = device
    ? devices.filter((entry) => entry.brand === device.brand && entry.id !== device.id)
    : []
  const matchedParts = device ? parts.filter((part) => part.deviceModelId === device.id) : []

  if (isLoading) {
    return (
      <section className="section-void pb-24 pt-32">
        <div className="container-st">
          <Skeleton className="h-64 w-full" />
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

  if (!device) {
    return (
      <section className="section-void pb-32 pt-40">
        <div className="container-st">
          <EmptyState
            icon={ArrowLeft}
            title="Device not found."
            copy="This device isn't in the compatibility index yet."
            action={
              <Button asChild>
                <Link to="/device-finder">Open device finder</Link>
              </Button>
            }
          />
        </div>
      </section>
    )
  }

  const compatibility = device.compatibility ?? []
  const counts = compatibility.reduce(
    (acc, part) => {
      acc[part.status] += 1
      return acc
    },
    { CONFIRMED: 0, MERCHANT_REPORTED: 0, COMMUNITY_REPORTED: 0, UNKNOWN: 0 },
  )

  return (
    <>
      <PageHero
        index="04 / Device file"
        label={`${device.brand} · ${device.year}`}
        title={
          <>
            {device.name} <em className="serif-accent signal-text">{device.subtitle}.</em>
          </>
        }
        description="The complete compatibility record for this machine — every part, upgrade and service item, tagged by how the claim was verified."
        compact
      >
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="signal">{device.catalogCode}</Badge>
          <Badge tone="electric">{counts.CONFIRMED} lab confirmed</Badge>
          <Badge tone="muted">{compatibility.length} records</Badge>
        </div>
      </PageHero>

      <section className="section-void pb-10">
        <div className="container-st">
          <Link
            to="/device-finder"
            className="mb-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-signal"
          >
            <ArrowLeft size={13} /> Device finder
          </Link>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden border border-white/10">
                <div className="aspect-[4/3]">
                  <img src={device.image} alt={device.name} className="h-full w-full object-cover" />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1322]/70 to-transparent" />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {(
                  [
                    ['CONFIRMED', counts.CONFIRMED],
                    ['MERCHANT_REPORTED', counts.MERCHANT_REPORTED],
                    ['COMMUNITY_REPORTED', counts.COMMUNITY_REPORTED],
                    ['UNKNOWN', counts.UNKNOWN],
                  ] as const
                ).map(([status, count]) => {
                  const meta = compatibilityMeta[status]
                  return (
                    <div
                      key={status}
                      className={cn(
                        'border px-4 py-3',
                        toneClasses[meta.tone],
                      )}
                    >
                      <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em]">
                        <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} />
                        {meta.short}
                      </div>
                      <div className="mt-1 font-display text-2xl text-frost">{count}</div>
                    </div>
                  )
                })}
              </div>

              {matchedParts.length > 0 && (
                <div className="mt-6 border border-white/10 bg-[#0a1120]/70 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="eyebrow text-muted">Matched spare parts</span>
                    <span className="micro text-muted/60">{matchedParts.length} SKUs</span>
                  </div>
                  <ul className="divide-y divide-white/[0.07]">
                    {matchedParts.map((part) => (
                      <li key={part.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate font-display text-[13px] text-chrome/85">{part.name}</p>
                          <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                            {part.catalogCode}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge tone={part.availability === 'IN_STOCK' ? 'signal' : 'muted'}>
                            {part.availability === 'IN_STOCK' ? 'In stock' : 'Unavailable'}
                          </Badge>
                          <span className="mono text-[11px] text-frost">
                            {formatPrice(part.priceFrom)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant="ghost" size="sm" className="mt-4 w-full">
                    <Link to={`/spare-parts?device=${device.slug}`}>
                      Browse spare parts <ArrowUpRight size={13} />
                    </Link>
                  </Button>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="border border-white/12 bg-[#0a1120]/80">
                <div className="border-b border-white/10 p-5 sm:p-6">
                  <span className="eyebrow text-muted">Compatibility ledger</span>
                  <p className="mt-2 max-w-[52ch] text-[13px] leading-relaxed text-chrome/55">
                    Each row is a claim with a confidence level. CONFIRMED means the SouqTech lab
                    physically tested the pairing; the rest carry their evidence trail in the note.
                  </p>
                </div>
                <ul className="divide-y divide-white/[0.07]">
                  {compatibility.map((part) => (
                    <li key={part.id} className="px-5 py-5 sm:px-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-[16px] font-medium text-frost">
                              {part.part}
                            </h3>
                            <StatusPill status={part.status} />
                          </div>
                          <p className="mt-1.5 max-w-[56ch] text-[12px] leading-relaxed text-chrome/55">
                            {part.note}
                          </p>
                          <span className="mt-1 inline-block font-mono text-[9px] uppercase tracking-[0.12em] text-muted/70">
                            {part.category}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="micro text-muted/60">Index from</div>
                          <div className="mono text-[15px] text-frost">
                            {part.priceFrom === null ? 'Not sold' : formatPrice(part.priceFrom)}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {related.length > 0 && (
                <div className="mt-8">
                  <div className="mb-4 flex items-center gap-4">
                    <span className="mono text-[11px] text-signal">04.1</span>
                    <span className="h-px w-8 bg-white/20" />
                    <span className="eyebrow text-muted">Same brand</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {related.map((entry) => (
                      <Link
                        key={entry.id}
                        to={`/devices/${entry.slug}`}
                        className="group flex items-center gap-4 border border-white/10 bg-[#0a1120]/70 p-3 transition-colors hover:border-signal/35"
                      >
                        <img
                          src={entry.image}
                          alt=""
                          className="h-14 w-20 shrink-0 object-cover opacity-80"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[13px] text-frost group-hover:text-signal">
                            {entry.name}
                          </p>
                          <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                            {entry.subtitle}
                          </p>
                        </div>
                        <ArrowUpRight size={14} className="shrink-0 text-muted group-hover:text-signal" />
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
