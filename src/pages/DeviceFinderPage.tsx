import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight, Cpu, Search, ScanLine } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Pagination } from '../components/common/Pagination'
import { Skeleton } from '../components/common/Primitives'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { StatusPill } from '../components/common/StatusPill'
import { useDeviceModelsPage, useSpareParts, useDeviceById } from '../lib/hooks/useCatalog'
import { useDebouncedValue } from '../lib/hooks/useDebouncedValue'
import { cn, formatPrice } from '../lib/utils'
import type { Device } from '../types'

function DeviceCard({
  device,
  active,
  onSelect,
}: {
  device: Device
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        'group relative overflow-hidden border text-left transition-colors duration-300',
        active
          ? 'border-signal/50 bg-signal/[0.06]'
          : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]',
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={device.image}
          alt={device.name}
          loading="lazy"
          className={cn(
            'h-full w-full object-cover transition-[filter,transform,opacity] duration-700',
            active
              ? 'scale-[1.03] opacity-100'
              : 'opacity-50 grayscale group-hover:scale-[1.02] group-hover:opacity-80 group-hover:grayscale-0',
          )}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050912]/80 to-transparent" />
        <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between">
          <span className="font-display text-[13px] font-medium text-frost">{device.name}</span>
          <span className="mono text-[8px] uppercase tracking-[0.1em] text-white/60">
            {device.subtitle}
          </span>
        </div>
      </div>
    </button>
  )
}

export function DeviceFinderPage() {
  const { data: parts = [] } = useSpareParts()
  const [params] = useSearchParams()
  const [activeId, setActiveId] = useState<string | null>(params.get('device'))
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  const { data: result, isLoading, isFetching } = useDeviceModelsPage({
    q: debouncedQuery || undefined,
    page,
    limit: 20,
  })
  const devices = result?.data ?? []
  const total = result?.total ?? 0

  const selectedId = activeId ?? devices[0]?.id ?? null
  const pageMatch = devices.find(
    (device) => device.id === selectedId || device.slug === selectedId,
  )
  const { data: activeDevice } = useDeviceById(selectedId ?? undefined)
  const active = activeDevice ?? pageMatch
  const relatedParts = active
    ? parts.filter((part) => part.deviceModelId === active.id)
    : []

  const compatibility = activeDevice?.compatibility ?? []

  const counts = activeDevice
    ? compatibility.reduce(
        (acc, part) => {
          acc[part.status] += 1
          return acc
        },
        { CONFIRMED: 0, MERCHANT_REPORTED: 0, COMMUNITY_REPORTED: 0, UNKNOWN: 0 } as Record<string, number>,
      )
    : null

  return (
    <>
      <PageHero
        index="04"
        label="Device intelligence"
        title={
          <>
            Find what <em className="serif-accent signal-text">fits.</em>
          </>
        }
        description="Select your machine and see every compatible part, upgrade and service component — each tagged with how that compatibility claim was verified."
      />

      <section className="section-void pb-24 pt-10">
        <div className="container-st">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Device rail */}
            <div className="lg:col-span-4">
              <div className="border border-white/10 bg-[#0a1120]/80">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4">
                  <span className="flex items-center gap-2 eyebrow text-chrome/70">
                    <ScanLine size={12} className="text-signal" /> Your device
                  </span>
                  <span className="micro text-muted/60">
                    {isLoading ? '…' : `${devices.length} of ${total}`}
                  </span>
                </div>
                <div className="border-b border-white/10 p-3">
                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <Input
                      value={query}
                      onChange={(event) => {
                        setQuery(event.target.value)
                        setPage(1)
                      }}
                      placeholder="Filter devices…"
                      className="h-10 pl-8 text-[11px]"
                      aria-label="Filter devices"
                    />
                  </div>
                </div>
                <div className="max-h-[560px] space-y-2 overflow-y-auto p-3">
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, index) => (
                      <Skeleton key={index} className="aspect-[16/9]" />
                    ))
                  ) : devices.length === 0 ? (
                    <p className="px-2 py-6 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      No devices match
                    </p>
                  ) : (
                    devices.map((device) => (
                      <DeviceCard
                        key={device.id}
                        device={device}
                        active={active?.id === device.id}
                        onSelect={() => setActiveId(device.id)}
                      />
                    ))
                  )}
                </div>
                <div className="border-t border-white/10 p-3">
                  <Pagination
                    page={result?.page ?? page}
                    totalPages={result?.totalPages ?? 1}
                    total={result?.total}
                    limit={result?.limit ?? 20}
                    isLoading={isFetching}
                    onPageChange={setPage}
                  />
                </div>
              </div>
            </div>

            {/* Compatibility panel */}
            <div className="lg:col-span-8">
              {active && counts ? (
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="border border-white/12 bg-[#0a1120]/80"
                >
                  <div className="relative h-44 overflow-hidden border-b border-white/10">
                    <img src={active.image} alt="" className="h-full w-full object-cover opacity-60" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a1120] via-[#0a1120]/40 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="mono text-[10px] uppercase tracking-[0.16em] text-signal">
                            {active.brand}
                          </span>
                          <span className="h-1 w-1 rounded-full bg-white/20" />
                          <span className="micro text-muted">{active.year}</span>
                        </div>
                        <h2 className="mt-1 display-md text-frost">{active.name}</h2>
                      </div>
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/devices/${active.slug}`}>
                          Device file <ArrowUpRight size={13} />
                        </Link>
                      </Button>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {active.catalogCode} · {active.subtitle}
                      </span>
                      <div className="flex gap-1.5">
                        <span className="border border-signal/30 bg-signal/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-signal">
                          {counts.CONFIRMED} confirmed
                        </span>
                        <span className="border border-electric/30 bg-electric/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#7f9cff]">
                          {counts.MERCHANT_REPORTED} merchant
                        </span>
                        <span className="border border-ember/30 bg-ember/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ember">
                          {counts.COMMUNITY_REPORTED} community
                        </span>
                      </div>
                    </div>

                    <ul className="divide-y divide-white/[0.07]">
                      {compatibility.map((part, index) => (
                        <motion.li
                          key={part.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 + index * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          className="grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-center"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-[15px] font-medium text-frost">
                                {part.part}
                              </span>
                              <StatusPill status={part.status} />
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-chrome/50">
                              {part.category} · {part.note}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <div className="text-right">
                              <div className="micro text-muted/60">From</div>
                              <div className="mono text-[13px] text-frost">
                                {part.priceFrom === null ? '—' : formatPrice(part.priceFrom)}
                              </div>
                            </div>
                            <Button asChild size="sm" variant="ghost">
                              <Link to={`/spare-parts?device=${active.slug}`}>
                                Parts <ArrowUpRight size={12} />
                              </Link>
                            </Button>
                          </div>
                        </motion.li>
                      ))}
                    </ul>

                    {relatedParts.length > 0 && (
                      <div className="mt-4 border-t border-white/10 pt-4">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="eyebrow text-muted">Matched spare parts</span>
                          <Link
                            to={`/spare-parts?device=${active.slug}`}
                            className="font-mono text-[9px] uppercase tracking-[0.12em] text-signal hover:underline"
                          >
                            View all {relatedParts.length}
                          </Link>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {relatedParts.slice(0, 4).map((part) => (
                            <Link
                              key={part.id}
                              to={`/spare-parts?device=${active.slug}`}
                              className="group flex items-center justify-between gap-3 border border-white/[0.08] bg-white/[0.02] p-3 transition-colors hover:border-signal/30 hover:bg-signal/[0.04]"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-display text-[12px] text-chrome/85 group-hover:text-frost">
                                  {part.name}
                                </p>
                                <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                                  {part.category}
                                </p>
                              </div>
                              <span className="mono text-[11px] text-frost">
                                {formatPrice(part.priceFrom)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/70">
                        <Cpu size={10} className="text-ember" />
                        Compatibility is reported, never guessed
                      </span>
                      <StatusPill status="CONFIRMED" />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <EmptyState
                  icon={Cpu}
                  title="Select a device to begin."
                  copy="Compatibility records are grouped by exact model — pick a machine on the left."
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
