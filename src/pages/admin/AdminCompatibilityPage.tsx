import { useState } from 'react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Form'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminCompatibilities, useAdminMutations } from '../../lib/hooks/useApi'
import { compatibilityMeta } from '../../lib/utils'
import type { CompatibilityStatus } from '../../types'

const STATUSES: CompatibilityStatus[] = [
  'CONFIRMED',
  'MERCHANT_REPORTED',
  'COMMUNITY_REPORTED',
  'UNKNOWN',
]

const toUpper = (value: string): CompatibilityStatus =>
  value.toUpperCase().replace(/-/g, '_') as CompatibilityStatus

export function AdminCompatibilityPage() {
  const [statusFilter, setStatusFilter] = useState<CompatibilityStatus | 'ALL'>('ALL')
  const [page, setPage] = useState(1)
  const { data: result, isLoading, isFetching } = useAdminCompatibilities({
    status: statusFilter === 'ALL' ? undefined : statusFilter.toLowerCase(),
    page,
    limit: 20,
  })
  const { reviewCompatibility } = useAdminMutations()

  const records = result?.data ?? []

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Compatibility"
      subtitle="Device ↔ part records and their confidence"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 10</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Compatibility lab</span>
        </div>
        <h1 className="display-md text-frost">
          Compatibility <em className="serif-accent signal-text">ledger.</em>
        </h1>
        <div className="mt-5 flex flex-wrap gap-3">
          <Select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as CompatibilityStatus | 'ALL')
              setPage(1)
            }}
            className="h-10 w-56"
          >
            <option value="ALL">All statuses</option>
            {STATUSES.filter((status) => status !== 'UNKNOWN').map((status) => (
              <option key={status} value={status}>{compatibilityMeta[status].label}</option>
            ))}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="border border-dashed border-white/15 px-6 py-12 text-center">
          <p className="font-display text-[15px] text-chrome/70">No records match that filter.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Device', 'Part', 'Status', 'Source', 'Notes', ''].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {records.map((record) => {
                const status = toUpper(record.status)
                const meta = compatibilityMeta[status] ?? compatibilityMeta.COMMUNITY_REPORTED
                return (
                  <tr key={record.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5 text-[13px] text-chrome/80">
                      {record.deviceModel.brand} {record.deviceModel.model}
                    </td>
                    <td className="px-4 py-3.5 font-display text-[13px] text-frost">
                      {record.part.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10px] capitalize text-chrome/60">
                      {record.source || '—'}
                    </td>
                    <td className="max-w-[220px] px-4 py-3.5 text-[11.5px] text-chrome/55">
                      {record.notes ?? '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <Select
                        value={status}
                        disabled={reviewCompatibility.isPending}
                        onChange={(event) =>
                          reviewCompatibility.mutate({
                            id: record.id,
                            status: event.target.value.toLowerCase(),
                          })
                        }
                        className="h-9 w-44"
                        aria-label={`Status for ${record.part.name}`}
                      >
                        {STATUSES.map((entry) => (
                          <option key={entry} value={entry}>{compatibilityMeta[entry].short}</option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination
        className="mt-4"
        page={result?.page ?? page}
        totalPages={result?.totalPages ?? 1}
        total={result?.total}
        limit={result?.limit ?? 20}
        isLoading={isFetching}
        onPageChange={setPage}
      />
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        {records.length} records{result ? ` of ${result.total}` : ''} · reviews are written to the audit log
      </p>
    </DashboardShell>
  )
}
