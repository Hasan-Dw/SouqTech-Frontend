import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, PackageSearch, Search, Wrench } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { StatusPill } from '../components/common/StatusPill'
import { Input } from '../components/ui/input'
import { Select } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { useDevices, usePartCompatibility, useSpareParts } from '../lib/hooks/useCatalog'
import { docId, mapCompatibilityStatus, type ApiCompatibility } from '../lib/api/mappers'
import { availabilityMeta, cn, formatPrice, toneDot } from '../lib/utils'
import type { CompatibilityStatus } from '../types'

const COMPAT_OPTIONS: { value: CompatibilityStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Any compatibility' },
  { value: 'CONFIRMED', label: 'Lab confirmed' },
  { value: 'MERCHANT_REPORTED', label: 'Merchant reported' },
  { value: 'COMMUNITY_REPORTED', label: 'Community reported' },
  { value: 'UNKNOWN', label: 'Unverified' },
]

export function SparePartsPage() {
  const [params, setParams] = useSearchParams()
  const { data: parts = [], isLoading } = useSpareParts()
  const { data: devices = [] } = useDevices()

  const device = params.get('device') ?? 'ALL'
  const compat = (params.get('compat') ?? 'ALL') as CompatibilityStatus | 'ALL'
  const category = params.get('category') ?? 'ALL'
  const query = params.get('q') ?? ''
  const [searchInput, setSearchInput] = useState(query)

  const partIds = useMemo(() => parts.map((part) => part.id), [parts])
  const compatQueries = usePartCompatibility(partIds)

  const compatIndex = useMemo(() => {
    const rank: Record<CompatibilityStatus, number> = {
      CONFIRMED: 0,
      MERCHANT_REPORTED: 1,
      COMMUNITY_REPORTED: 2,
      UNKNOWN: 3,
    }
    const map = new Map<
      string,
      { status: CompatibilityStatus; deviceIds: Set<string>; note?: string }
    >()
    parts.forEach((part, index) => {
      const records = (compatQueries[index]?.data ?? []) as ApiCompatibility[]
      let best: { status: CompatibilityStatus; note?: string } | null = null
      const deviceIds = new Set<string>()
      for (const record of records) {
        const status = mapCompatibilityStatus(record.status)
        deviceIds.add(docId(record.deviceModel))
        if (!best || rank[status] < rank[best.status]) {
          best = { status, note: record.notes }
        }
      }
      map.set(part.id, {
        status: best?.status ?? 'UNKNOWN',
        deviceIds,
        note: best?.note,
      })
    })
    return map
  }, [parts, compatQueries])

  const selectedDevice = devices.find((entry) => entry.slug === device)
  const deviceNameFor = useCallback((partId: string) => {
    const entry = compatIndex.get(partId)
    if (!entry || entry.deviceIds.size === 0) return undefined
    const names = devices
      .filter((entry2) => entry.deviceIds.has(entry2.id))
      .map((entry2) => entry2.name)
    return names.slice(0, 2).join(', ') || undefined
  }, [compatIndex, devices])

  const categories = useMemo(
    () => Array.from(new Set(parts.map((part) => part.category))).sort(),
    [parts],
  )

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return parts.filter((part) => {
      const entry = compatIndex.get(part.id)
      if (device !== 'ALL' && selectedDevice) {
        const fits =
          part.deviceModelId === selectedDevice.id ||
          (entry?.deviceIds.has(selectedDevice.id) ?? false)
        if (!fits) return false
      }
      if (compat !== 'ALL' && entry?.status !== compat) return false
      if (category !== 'ALL' && part.category !== category) return false
      if (!normalized) return true
      return [part.name, part.brand, part.category, part.catalogCode, deviceNameFor(part.id) ?? '']
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    })
  }, [parts, device, compat, category, query, compatIndex, selectedDevice, deviceNameFor])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value === 'ALL' || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const hasFilters = device !== 'ALL' || compat !== 'ALL' || category !== 'ALL' || query !== ''
  const activeDevice = devices.find((entry) => entry.slug === device)

  return (
    <>
      <PageHero
        index="04 / Parts"
        label="Spare parts index"
        title={
          <>
            The parts that <em className="serif-accent signal-text">keep it alive.</em>
          </>
        }
        description="Batteries, boards, fans and power components — every listing tied to the device it belongs to, with the same confidence labels as the compatibility index."
      >
        {activeDevice && (
          <div className="flex items-center gap-3 border border-signal/25 bg-signal/[0.06] px-4 py-3">
            <Wrench size={14} className="shrink-0 text-signal" />
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-chrome/80">
              Filtered to parts for <span className="text-signal">{activeDevice.name}</span>
            </span>
            <button
              type="button"
              onClick={() => setParam('device', 'ALL')}
              className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em] text-muted hover:text-frost"
            >
              Clear
            </button>
          </div>
        )}
      </PageHero>

      <section className="section-void pb-24 pt-10">
        <div className="container-st">
          <div className="mb-8 grid gap-3 border border-white/10 bg-[#0a1120]/80 p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                setParam('q', searchInput.trim())
              }}
              className="relative"
            >
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search parts, brands, codes…"
                className="h-11 pl-9 text-[12px]"
                aria-label="Search spare parts"
              />
            </form>
            <Select
              value={device}
              onChange={(event) => setParam('device', event.target.value)}
              aria-label="Filter by device"
            >
              <option value="ALL">All devices</option>
              {devices.map((entry) => (
                <option key={entry.id} value={entry.slug}>
                  {entry.name}
                </option>
              ))}
            </Select>
            <Select
              value={compat}
              onChange={(event) => setParam('compat', event.target.value)}
              aria-label="Filter by compatibility"
            >
              {COMPAT_OPTIONS.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </Select>
            <Select
              value={category}
              onChange={(event) => setParam('category', event.target.value)}
              aria-label="Filter by category"
            >
              <option value="ALL">All part types</option>
              {categories.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </Select>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-11"
                onClick={() => {
                  setSearchInput('')
                  setParams({}, { replace: true })
                }}
              >
                Reset
              </Button>
            )}
          </div>

          <div className="mb-6 flex items-center justify-between">
            <span className="mono text-[10px] uppercase tracking-[0.14em] text-chrome/60">
              {filtered.length} {filtered.length === 1 ? 'part' : 'parts'}
            </span>
            <span className="micro text-muted/60">repair-grade</span>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/3]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No parts match those filters."
              copy="Try widening the device or compatibility filter — new parts are added as workshops report them."
              action={
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSearchInput('')
                    setParams({}, { replace: true })
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((part) => {
                const meta = availabilityMeta[part.availability]
                return (
                  <article
                    key={part.id}
                    className="group flex h-full flex-col border border-white/10 bg-[#0a1120]/70 transition-colors hover:border-white/25"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10">
                      <img
                        src={part.image}
                        alt={part.name}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-85 transition-[transform,opacity] duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1120] via-transparent to-transparent" />
                      <div className="absolute left-3 top-3">
                        <StatusPill status={compatIndex.get(part.id)?.status ?? 'UNKNOWN'} />
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                        <span className="micro text-white/55">{part.catalogCode}</span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em]',
                            meta.tone === 'signal' ? 'text-signal' : meta.tone === 'ember' ? 'text-ember' : 'text-muted',
                          )}
                        >
                          <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} />
                          {meta.label}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="mono text-[10px] uppercase tracking-[0.16em] text-signal/80">
                          {part.brand}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                          {part.category}
                        </span>
                      </div>
                      <h3 className="font-display text-[16px] font-medium leading-tight text-frost">
                        {part.name}
                      </h3>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-chrome/50">{compatIndex.get(part.id)?.note ?? part.summary}</p>
                      {deviceNameFor(part.id) && (
                        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/70">
                          Fits · {deviceNameFor(part.id)}
                        </p>
                      )}
                      <div className="mt-auto flex items-end justify-between gap-4 pt-5">
                        <div>
                          <div className="micro mb-1 text-muted">From</div>
                          <div className="mono text-[1.15rem] font-medium text-frost">
                            {formatPrice(part.priceFrom)}
                          </div>
                          <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                            {part.merchantCount} merchants
                          </div>
                        </div>
                        <Button asChild size="sm" variant="ghost">
                          <Link to={`/products?q=${encodeURIComponent(part.name)}`}>
                            Find offers <ArrowUpRight size={13} />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
