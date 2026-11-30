import { useState } from 'react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Pagination } from '../../components/common/Pagination'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminMutations, useAdminReports } from '../../lib/hooks/useApi'
import { cn } from '../../lib/utils'
import type { ReportStatus, ReportType } from '../../types'

const STATUS_TONE: Record<ReportStatus, 'ember' | 'electric' | 'signal' | 'muted'> = {
  open: 'ember',
  in_review: 'electric',
  resolved: 'signal',
  dismissed: 'muted',
}

const TYPE_LABEL: Record<ReportType, string> = {
  price_mismatch: 'Price mismatch',
  counterfeit: 'Counterfeit',
  scam: 'Scam',
  bad_actor: 'Bad actor',
  other: 'Other',
}

export function AdminReportsPage() {
  const [filter, setFilter] = useState<ReportStatus | 'ALL'>('ALL')
  const [page, setPage] = useState(1)
  const { data: result, isLoading, isFetching } = useAdminReports({
    status: filter === 'ALL' ? undefined : filter,
    page,
    limit: 20,
  })
  const { updateReport } = useAdminMutations()

  const list = result?.data ?? []

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Reports"
      subtitle="Community flags and trust issues"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 13</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Trust & safety</span>
        </div>
        <h1 className="display-md text-frost">
          Report <em className="serif-accent signal-text">triage.</em>
        </h1>
        <div className="mt-5 flex flex-wrap gap-2">
          {(['ALL', 'open', 'in_review', 'resolved', 'dismissed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => { setFilter(status); setPage(1) }}
              className={cn(
                'border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors',
                filter === status
                  ? 'border-signal/50 bg-signal/10 text-signal'
                  : 'border-white/12 text-muted hover:text-frost',
              )}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="border border-dashed border-white/15 px-5 py-10 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          No reports in this state.
        </p>
      ) : (
        <div className="space-y-3">
          {list.map((report) => (
            <div key={report.id} className="border border-white/10 bg-[#0a1120]/70 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={STATUS_TONE[report.status]}>{report.status.replace('_', ' ')}</Badge>
                    <Badge tone="muted">{TYPE_LABEL[report.type] ?? report.type}</Badge>
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                      {report.entityType} / {report.entityId}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-[15px] font-medium text-frost">
                    {report.subject ?? report.detail.slice(0, 80)}
                  </h3>
                  <p className="mt-1 max-w-[64ch] text-[12.5px] leading-relaxed text-chrome/55">
                    {report.detail}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-muted">
                    filed {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : '—'}
                    {report.reporter?.email ? ` · ${report.reporter.email}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {report.status === 'open' && (
                    <Button
                      size="sm"
                      disabled={updateReport.isPending}
                      onClick={() => updateReport.mutate({ id: report.id, status: 'in_review' })}
                    >
                      Start review
                    </Button>
                  )}
                  {report.status === 'in_review' && (
                    <>
                      <Button
                        size="sm"
                        disabled={updateReport.isPending}
                        onClick={() => updateReport.mutate({ id: report.id, status: 'resolved' })}
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={updateReport.isPending}
                        onClick={() => updateReport.mutate({ id: report.id, status: 'dismissed' })}
                      >
                        Dismiss
                      </Button>
                    </>
                  )}
                  {(report.status === 'resolved' || report.status === 'dismissed') && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={updateReport.isPending}
                      onClick={() => updateReport.mutate({ id: report.id, status: 'open' })}
                    >
                      Reopen
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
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
    </DashboardShell>
  )
}
