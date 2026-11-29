import { Link } from 'react-router-dom'
import { ArrowUpRight, Boxes, ClipboardList, FileWarning, Store, Users } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminAuditLogs, useAdminStats } from '../../lib/hooks/useApi'
import { useCategories } from '../../lib/hooks/useCatalog'
import { formatCompact } from '../../lib/utils'

export function AdminDashboardPage() {
  const { data: stats, isLoading } = useAdminStats()
  const { data: categories = [] } = useCategories()
  const { data: auditPage } = useAdminAuditLogs({ limit: 6 })

  const cards = [
    { label: 'Products', value: stats ? formatCompact(stats.products) : '—', icon: Boxes, to: '/admin/products' },
    { label: 'Merchants', value: stats ? formatCompact(stats.merchants) : '—', icon: Store, to: '/admin/merchants' },
    { label: 'Users', value: stats ? formatCompact(stats.users) : '—', icon: Users, to: '/admin/users' },
    { label: 'Offers', value: stats ? formatCompact(stats.offers) : '—', icon: ArrowUpRight, to: '/admin/offers' },
  ]

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Overview"
      subtitle="Platform health · SouqTech operations"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 01</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Command center</span>
        </div>
        <h1 className="display-md text-frost">
          The whole <em className="serif-accent signal-text">souq.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          Merchants, products, compatibility records, reports and the audit trail — everything the
          platform runs on, in one console.
        </p>
      </div>

      {isLoading ? (
        <div className="mb-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="mb-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((stat) => (
            <Link
              key={stat.label}
              to={stat.to}
              className="group border border-white/10 bg-[#0a1120]/70 p-5 transition-colors hover:border-signal/35"
            >
              <div className="flex items-center justify-between">
                <stat.icon size={16} className="text-signal" />
                <ArrowUpRight size={13} className="text-muted transition-colors group-hover:text-signal" />
              </div>
              <div className="mt-4 font-display text-[26px] text-frost">{stat.value}</div>
              <div className="micro mt-1 text-muted/70">{stat.label}</div>
            </Link>
          ))}
        </div>
      )}

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="border border-ember/25 bg-ember/[0.05] p-5">
          <div className="flex items-center justify-between">
            <ClipboardList size={16} className="text-ember" />
            <Badge tone="ember">Queue</Badge>
          </div>
          <div className="mt-3 font-display text-3xl text-frost">
            {stats ? stats.totalMerchants ?? stats.merchants : '—'}
          </div>
          <div className="micro mt-1 text-muted/70">total merchants ({stats?.merchants ?? 0} approved)</div>
          <Button asChild variant="ghost" size="sm" className="mt-3">
            <Link to="/admin/merchants">Manage</Link>
          </Button>
        </div>
        <div className="border border-electric/25 bg-electric/[0.05] p-5">
          <div className="flex items-center justify-between">
            <FileWarning size={16} className="text-[#7f9cff]" />
            <Badge tone="electric">Queue</Badge>
          </div>
          <div className="mt-3 font-display text-3xl text-frost">
            {stats ? stats.openReports : '—'}
          </div>
          <div className="micro mt-1 text-muted/70">open reports</div>
          <Button asChild variant="ghost" size="sm" className="mt-3">
            <Link to="/admin/reports">Triage</Link>
          </Button>
        </div>
        <div className="border border-white/10 bg-[#0a1120]/70 p-5">
          <div className="flex items-center justify-between">
            <Boxes size={16} className="text-signal" />
            <Badge tone="signal">Catalog</Badge>
          </div>
          <div className="mt-3 font-display text-3xl text-frost">
            {stats ? stats.totalProducts ?? stats.products : '—'}
          </div>
          <div className="micro mt-1 text-muted/70">products ({stats?.products ?? 0} active)</div>
          <Button asChild variant="ghost" size="sm" className="mt-3">
            <Link to="/admin/products">Inspect</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center gap-3">
            <span className="mono text-[11px] text-signal">ADM / 02</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="eyebrow text-muted">Recent audit events</span>
          </div>
          {auditPage?.data.length ? (
            <ul className="divide-y divide-white/[0.07] border border-white/10 bg-[#0a1120]/60">
              {auditPage.data.map((log) => (
                <li key={log.id} className="flex items-start justify-between gap-4 px-4 py-3.5">
                  <div className="min-w-0">
                    <p className="font-display text-[13px] text-frost">{log.action}</p>
                    <p className="mt-0.5 truncate text-[11px] text-chrome/55">
                      {log.entityType}
                      {log.actor?.email ? ` · ${log.actor.email}` : ''}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-[10px] text-muted">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-dashed border-white/15 px-5 py-8 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              No audit events yet.
            </p>
          )}
          <Button asChild variant="ghost" size="sm" className="mt-3">
            <Link to="/admin/audit-logs">Full audit trail</Link>
          </Button>
        </div>

        <div className="lg:col-span-5">
          <div className="mb-3 flex items-center gap-3">
            <span className="mono text-[11px] text-signal">ADM / 03</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="eyebrow text-muted">Taxonomy</span>
          </div>
          <div className="border border-white/10 bg-[#0a1120]/60">
            {categories.map((category) => (
              <div
                key={category.slug}
                className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 last:border-0"
              >
                <div>
                  <p className="font-display text-[13px] text-frost">{category.name}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                    {category.slug}
                  </p>
                </div>
                <div className="text-right">
                  <div className="mono text-[13px] text-frost">
                    {category.count ?? category.productCount ?? 0}
                  </div>
                  <div className="micro text-muted/60">products</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
