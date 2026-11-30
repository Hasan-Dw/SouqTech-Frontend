import { useState } from 'react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Pagination } from '../../components/common/Pagination'
import { Input } from '../../components/ui/input'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminAuditLogs } from '../../lib/hooks/useApi'
import type { UserRole } from '../../types'

const ROLE_TONE: Record<string, 'ember' | 'signal' | 'electric' | 'muted'> = {
  admin: 'ember',
  merchant: 'signal',
  customer: 'muted',
}

export function AdminAuditLogsPage() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const { data: result, isLoading, isFetching } = useAdminAuditLogs({ page, limit: 50 })

  const logs = result?.data ?? []
  const filtered = logs.filter((log) => {
    if (!query.trim()) return true
    return [log.actor?.email, log.actor?.fullName, log.action, log.entityType, log.detail]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  })

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Audit logs"
      subtitle="Every privileged action, recorded"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 14</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Trail</span>
        </div>
        <h1 className="display-md text-frost">
          Audit <em className="serif-accent signal-text">trail.</em>
        </h1>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search events, actors, entities…"
          className="mt-5 h-10 max-w-sm"
          aria-label="Search audit logs"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Timestamp', 'Actor', 'Action', 'Entity', 'Detail'].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {filtered.map((log) => (
                <tr key={log.id} className="align-top transition-colors hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[10px] text-muted">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-[12px] text-frost">
                        {log.actor?.fullName ?? log.actor?.email ?? 'system'}
                      </span>
                      {log.actor?.role && (
                        <Badge tone={ROLE_TONE[log.actor.role as UserRole] ?? 'muted'}>
                          {log.actor.role}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[10px] uppercase tracking-[0.08em] text-signal">
                    {log.action}
                  </td>
                  <td className="px-4 py-3.5 text-[12px] text-chrome/75">
                    {log.entityType}
                    {log.entityId ? ` / ${String(log.entityId).slice(-6)}` : ''}
                  </td>
                  <td className="max-w-[280px] px-4 py-3.5 text-[11.5px] leading-relaxed text-chrome/55">
                    {log.detail ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination
        className="mt-4"
        page={result?.page ?? page}
        totalPages={result?.totalPages ?? 1}
        total={result?.total}
        limit={result?.limit ?? 50}
        isLoading={isFetching}
        onPageChange={setPage}
      />
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        {filtered.length} events{result ? ` of ${result.total}` : ''} · append-only
      </p>
    </DashboardShell>
  )
}
