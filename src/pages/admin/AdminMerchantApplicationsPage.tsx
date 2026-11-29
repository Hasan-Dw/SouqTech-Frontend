import { useMemo, useState } from 'react'
import { BadgeCheck, XCircle } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminMerchants, useAdminMutations } from '../../lib/hooks/useApi'
import { cn } from '../../lib/utils'
import type { MerchantStatus } from '../../types'

const STATUS_TONE: Record<string, 'signal' | 'ember' | 'electric' | 'muted'> = {
  PENDING: 'ember',
  APPROVED: 'signal',
  REJECTED: 'muted',
  SUSPENDED: 'electric',
}

export function AdminMerchantApplicationsPage() {
  const [filter, setFilter] = useState<MerchantStatus | 'ALL'>('ALL')
  const { data: merchants = [], isLoading } = useAdminMerchants(
    filter === 'ALL' ? undefined : filter,
  )
  const { setMerchantStatus } = useAdminMutations()

  const applications = useMemo(
    () =>
      merchants
        .slice()
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
    [merchants],
  )

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: merchants.length }
    for (const app of merchants) {
      const status = app.status ?? 'PENDING'
      map[status] = (map[status] ?? 0) + 1
    }
    return map
  }, [merchants])

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Applications"
      subtitle="Merchant onboarding queue"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 05</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Onboarding</span>
        </div>
        <h1 className="display-md text-frost">
          Merchant <em className="serif-accent signal-text">applications.</em>
        </h1>
        <div className="mt-5 flex flex-wrap gap-2">
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={cn(
                'border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors',
                filter === status
                  ? 'border-signal/50 bg-signal/10 text-signal'
                  : 'border-white/12 text-muted hover:border-white/30 hover:text-frost',
              )}
            >
              {status.replace('_', ' ')} · {counts[status] ?? 0}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <p className="border border-dashed border-white/15 px-5 py-10 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          No merchant applications.
        </p>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const status = app.status ?? 'PENDING'
            return (
              <div key={app.id} className="border border-white/10 bg-[#0a1120]/70 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-[16px] font-medium text-frost">{app.name}</h3>
                      <Badge tone={STATUS_TONE[status] ?? 'muted'}>{status}</Badge>
                      <Badge tone="muted">{app.type}</Badge>
                    </div>
                    <p className="mt-1 text-[12px] text-chrome/55">
                      {app.city}
                      {app.district ? `, ${app.district}` : ''}
                      {app.createdAt ? ` · applied ${new Date(app.createdAt).toLocaleDateString()}` : ''}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted">
                      {app.email ?? ''} {app.phone ? `· ${app.phone}` : ''}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {app.specialties.map((specialty) => (
                        <span
                          key={specialty}
                          className="border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-chrome/60"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                    {app.description && (
                      <p className="mt-2 max-w-[64ch] text-[12px] italic leading-relaxed text-chrome/45">
                        "{app.description}"
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    {status === 'PENDING' && (
                      <Button
                        size="sm"
                        disabled={setMerchantStatus.isPending}
                        onClick={() =>
                          setMerchantStatus.mutate({ id: app.id, status: 'APPROVED' })
                        }
                      >
                        <BadgeCheck size={13} /> Approve
                      </Button>
                    )}
                    {status === 'APPROVED' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={setMerchantStatus.isPending}
                        onClick={() =>
                          setMerchantStatus.mutate({ id: app.id, status: 'SUSPENDED' })
                        }
                      >
                        Suspend
                      </Button>
                    )}
                    {status !== 'REJECTED' && status !== 'PENDING' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={setMerchantStatus.isPending}
                        onClick={() =>
                          setMerchantStatus.mutate({ id: app.id, status: 'REJECTED' })
                        }
                      >
                        <XCircle size={13} /> Reject
                      </Button>
                    )}
                    {status === 'REJECTED' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={setMerchantStatus.isPending}
                        onClick={() =>
                          setMerchantStatus.mutate({ id: app.id, status: 'PENDING' })
                        }
                      >
                        Reopen
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
      {setMerchantStatus.isError && (
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
          {setMerchantStatus.error instanceof Error
            ? setMerchantStatus.error.message
            : 'Update failed'}
        </p>
      )}
    </DashboardShell>
  )
}
