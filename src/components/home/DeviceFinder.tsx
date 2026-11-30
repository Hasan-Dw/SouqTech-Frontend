import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight, Cpu, ScanLine, Sparkles } from 'lucide-react'
import { useDeviceById, useDeviceModelsPage } from '../../lib/hooks/useCatalog'
import { Pagination } from '../common/Pagination'
import { cn } from '../../lib/utils'
import type { Device } from '../../types'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { DataNote, Skeleton } from '../common/Primitives'
import { SectionHeader } from '../common/SectionHeader'
import { StatusPill } from '../common/StatusPill'

function DeviceRail({
  devices,
  activeId,
  onSelect,
}: {
  devices: Device[]
  activeId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
      {devices.map((device) => {
        const active = device.id === activeId
        return (
          <button
            key={device.id}
            type="button"
            onClick={() => onSelect(device.id)}
            aria-pressed={active}
            className={cn(
              'group relative overflow-hidden border p-3 text-left transition-colors duration-300',
              active
                ? 'border-signal/45 bg-signal/[0.07]'
                : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]',
            )}
          >
            <div className="relative mb-3 aspect-[4/3] overflow-hidden bg-[#050912]">
              <img
                src={device.image}
                alt=""
                loading="lazy"
                className={cn(
                  'h-full w-full object-cover transition-[filter,transform,opacity] duration-700',
                  active
                    ? 'scale-[1.03] opacity-100'
                    : 'opacity-55 grayscale group-hover:scale-[1.02] group-hover:opacity-80 group-hover:grayscale-0',
                )}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050912]/70 to-transparent" />
              {active && (
                <motion.span
                  layoutId="device-active-frame"
                  className="absolute inset-0 border border-signal/60"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <span className="absolute bottom-1.5 left-1.5 micro text-white/60">{device.catalogCode}</span>
            </div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className={cn('truncate font-display text-[13px] font-medium leading-tight transition-colors', active ? 'text-frost' : 'text-chrome/75')}>
                  {device.name}
                </p>
                <p className="mt-0.5 truncate font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                  {device.subtitle}
                </p>
              </div>
              <span className={cn('mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full', active ? 'bg-signal' : 'bg-white/20')} />
            </div>
          </button>
        )
      })}
    </div>
  )
}

function CompatibilityPanel({ device }: { device: Device }) {
  const counts = (device.compatibility ?? []).reduce(
    (acc, part) => {
      acc[part.status] += 1
      return acc
    },
    { CONFIRMED: 0, MERCHANT_REPORTED: 0, COMMUNITY_REPORTED: 0, UNKNOWN: 0 },
  )

  return (
    <motion.div
      key={device.id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full flex-col"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="mono text-[10px] uppercase tracking-[0.16em] text-signal">{device.brand}</span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span className="micro text-muted">{device.year}</span>
          </div>
          <h3 className="mt-2 display-md text-frost">{device.name}</h3>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {device.subtitle} · {device.catalogCode}
          </p>
        </div>
        <div className="flex gap-1.5">
          <Badge tone="signal">{counts.CONFIRMED} confirmed</Badge>
          <Badge tone="electric">{counts.MERCHANT_REPORTED} merchant</Badge>
          <Badge tone="ember">{counts.COMMUNITY_REPORTED} community</Badge>
        </div>
      </div>

      <ul className="divide-y divide-white/[0.07]">
        {(device.compatibility ?? []).map((part, index) => (
          <motion.li
            key={part.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.06 + index * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="group grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-start"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-[14px] font-medium text-frost">{part.part}</span>
                <StatusPill status={part.status} />
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted/80">
                  {part.category}
                </span>
                <span className="h-1 w-1 rounded-full bg-white/15" />
                <span className="text-[11px] leading-relaxed text-chrome/50">{part.note}</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="text-right">
                <div className="micro text-muted/60">From</div>
                <div className="mono text-[12px] text-frost">
                  {part.priceFrom === null ? '—' : `$${part.priceFrom}`}
                </div>
              </div>
              <Link
                to="/device-finder"
                aria-label={`Find ${part.part}`}
                className="flex h-8 w-8 items-center justify-center border border-white/12 text-muted transition-colors hover:border-signal/40 hover:bg-signal/10 hover:text-signal"
              >
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </motion.li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/70">
          <Sparkles size={10} className="text-ember" />
          Compatibility is reported, never guessed
        </span>
        <Button asChild variant="ghost" size="sm">
          <Link to="/device-finder">
            Open device finder <ArrowUpRight size={12} />
          </Link>
        </Button>
      </div>
    </motion.div>
  )
}

export function DeviceFinder() {
  const [page, setPage] = useState(1)
  const { data: result, isLoading, isFetching } = useDeviceModelsPage({ page, limit: 8 })
  const devices = result?.data ?? []
  const total = result?.total ?? 0
  const [activeId, setActiveId] = useState<string | null>(null)
  const selectedId = activeId ?? devices[0]?.id ?? null
  const { data: fetched } = useDeviceById(selectedId ?? undefined)
  const pageMatch = devices.find((device) => device.id === selectedId)
  const active: Device | undefined = fetched ?? pageMatch

  return (
    <section
      id="devices"
      data-telemetry
      className="section-void noise py-20 md:py-28 lg:py-32"
      aria-labelledby="devices-title"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 opacity-45 blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.22), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 grid-dark opacity-30" aria-hidden="true" />

      <div className="container-st relative z-10">
        <SectionHeader
          index="04"
          label="Device intelligence"
          title={
            <span id="devices-title">
              Know what <em className="serif-accent signal-text">fits.</em>
            </span>
          }
          description="Pick the machine you own. We show the parts, upgrades and service components that actually belong in it — and how confident we are in each claim."
          action={
            <>
              <DataNote />
              <Button asChild variant="ghost" size="sm">
                <Link to="/device-finder">
                  All {total} devices <ArrowUpRight size={13} />
                </Link>
              </Button>
            </>
          }
        />

        {isLoading ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Skeleton className="h-[360px] lg:col-span-4" />
            <Skeleton className="h-[520px] lg:col-span-8" />
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-4">
              <div className="relative overflow-hidden border border-white/12 bg-[#0a1120] p-4">
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="flex items-center gap-2 eyebrow text-chrome/70">
                    <ScanLine size={12} className="text-signal" /> Select a device
                  </span>
                  <span className="micro text-muted/60">
                    {isLoading ? '…' : `${devices.length} of ${total}`}
                  </span>
                </div>
                <DeviceRail devices={devices} activeId={selectedId} onSelect={setActiveId} />
                <div className="mt-3">
                  <Pagination
                    page={result?.page ?? page}
                    totalPages={result?.totalPages ?? 1}
                    total={result?.total}
                    limit={result?.limit ?? 8}
                    isLoading={isFetching}
                    onPageChange={setPage}
                  />
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                  <Cpu size={11} className="text-signal/70" />
                  <span className="micro text-muted/70">
                    Four confidence levels. No assumptions.
                  </span>
                </div>
                <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-signal/10 blur-2xl" />
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="h-full border border-white/12 bg-[#0a1120]/80 p-5 backdrop-blur-sm sm:p-6">
                {active ? <CompatibilityPanel device={active} /> : null}
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 grid gap-2 border-t border-white/10 pt-5 sm:grid-cols-4">
          {[
            { status: 'CONFIRMED', label: 'Lab tested', copy: 'Physically verified by SouqTech' },
            { status: 'MERCHANT_REPORTED', label: 'Merchant reported', copy: 'Reported by 3+ verified sellers' },
            { status: 'COMMUNITY_REPORTED', label: 'Community', copy: 'Owner reports, pending review' },
            { status: 'UNKNOWN', label: 'Unverified', copy: 'No reliable data — check first' },
          ].map((item) => (
            <div key={item.status} className="flex items-start gap-3 border border-white/[0.07] bg-white/[0.02] p-3">
              <StatusPill status={item.status as 'CONFIRMED'} />
              <div>
                <p className="font-display text-[12px] text-chrome/80">{item.label}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-muted/70">{item.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
