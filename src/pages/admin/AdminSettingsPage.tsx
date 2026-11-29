import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { adminNav } from './nav'
import { apiConfig } from '../../lib/api/client'

export function AdminSettingsPage() {
  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Settings"
      subtitle="Runtime configuration"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 15</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Configuration</span>
        </div>
        <h1 className="display-md text-frost">
          Platform <em className="serif-accent signal-text">settings.</em>
        </h1>
      </div>

      <div className="grid max-w-2xl gap-6">
        <section className="border border-white/10 bg-[#0a1120]/80 p-6">
          <h2 className="mb-4 font-display text-[16px] text-frost">API connection</h2>
          <dl className="space-y-2 font-mono text-[11px]">
            {[
              ['API base', apiConfig.baseUrl],
              ['Timeout', `${apiConfig.timeoutMs}ms`],
              ['Auth', 'JWT bearer · HttpOnly not used — token in memory + localStorage'],
              ['Data source', 'Live backend — no mock fallback'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2">
                <dt className="uppercase tracking-[0.12em] text-muted">{label}</dt>
                <dd className="truncate text-right text-chrome/75">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border border-white/10 bg-[#0a1120]/80 p-6">
          <h2 className="mb-2 font-display text-[16px] text-frost">Moderation tools</h2>
          <p className="text-[12.5px] leading-relaxed text-chrome/55">
            Merchant approvals, user suspension, product visibility, offer moderation, report triage
            and compatibility reviews all live in their dedicated admin tabs and are enforced
            server-side. There are no client-side feature flags — the API is the source of truth.
          </p>
        </section>
      </div>
    </DashboardShell>
  )
}
