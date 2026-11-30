import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Monitor } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Pagination } from '../../components/common/Pagination'
import { Input } from '../../components/ui/input'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useDeviceModelsPage } from '../../lib/hooks/useCatalog'
import { useDebouncedValue } from '../../lib/hooks/useDebouncedValue'
import type { CompatibilityStatus } from '../../types'

export function AdminDevicesPage() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)
  const { data: result, isLoading, isFetching } = useDeviceModelsPage({
    q: debouncedQuery || undefined,
    page,
    limit: 20,
  })
  const devices = result?.data ?? []

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Devices"
      subtitle="Machines in the compatibility index"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 09</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Hardware index</span>
        </div>
        <h1 className="display-md text-frost">
          Device <em className="serif-accent signal-text">registry.</em>
        </h1>
        <Input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          placeholder="Search devices…"
          className="mt-5 h-10 max-w-xs"
          aria-label="Search devices"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-44" />
          ))}
        </div>
      ) : devices.length === 0 ? (
        <p className="border border-dashed border-white/15 px-5 py-10 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          No devices match that search.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {devices.map((device) => {
            const compatibility = (device as { compatibility?: { status: CompatibilityStatus }[] })
              .compatibility
            const confirmed = (compatibility ?? []).filter((p) => p.status === 'CONFIRMED').length
            return (
              <Link
                key={device.id}
                to={`/devices/${device.slug}`}
                className="group flex gap-4 border border-white/10 bg-[#0a1120]/70 p-4 transition-colors hover:border-signal/35"
              >
                <img
                  src={device.image}
                  alt=""
                  className="h-24 w-32 shrink-0 border border-white/10 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Monitor size={12} className="text-signal" />
                    <span className="mono text-[9px] uppercase tracking-[0.14em] text-signal">
                      {device.brand}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-[15px] font-medium text-frost group-hover:text-signal">
                    {device.name}
                  </h3>
                  <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                    {device.subtitle} · {device.catalogCode}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge tone="signal">{confirmed} confirmed</Badge>
                    <Badge tone="muted">{(compatibility ?? []).length} records</Badge>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
      <Pagination
        className="mt-6"
        page={result?.page ?? page}
        totalPages={result?.totalPages ?? 1}
        total={result?.total}
        limit={result?.limit ?? 20}
        isLoading={isFetching}
        onPageChange={setPage}
      />
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        {devices.length} devices{result ? ` of ${result.total}` : ''} · manage records in the compatibility tab
      </p>
    </DashboardShell>
  )
}
