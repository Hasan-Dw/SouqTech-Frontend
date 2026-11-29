import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogoLockup } from '../brand/Logo'
import { DataNote } from '../common/Primitives'

export function AuthLayout({
  index,
  title,
  subtitle,
  children,
  footer,
}: {
  index: string
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <section className="section-void noise relative flex min-h-[calc(100svh-0px)] items-center overflow-hidden pb-20 pt-32">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[460px] w-[860px] -translate-x-1/2 rounded-full opacity-50 blur-[130px]"
        style={{ background: 'radial-gradient(circle, rgba(49,92,255,0.3), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[480px] rounded-full opacity-30 blur-[110px]"
        style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.22), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 grid-dark opacity-30" aria-hidden="true" />

      <div className="container-st relative z-10">
        <div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-5">
              <div className="flex items-center gap-4">
                <span className="mono text-[11px] text-signal">{index}</span>
                <span className="h-px w-8 bg-white/20" />
                <span className="eyebrow text-muted">Account access</span>
              </div>
              <DataNote />
            </div>
            <h1 className="display-lg text-frost">
              {title} <em className="serif-accent signal-text">in.</em>
            </h1>
            <p className="mt-5 max-w-[42ch] text-[14px] leading-relaxed text-chrome/60">{subtitle}</p>
            <div className="mt-8 hidden border border-white/10 bg-white/[0.02] p-4 lg:block">
              <p className="micro mb-2 text-muted/70">One account for</p>
              <div className="flex flex-wrap gap-1.5">
                {['Buyers', 'Merchants', 'Workshops', 'Admins'].map((role) => (
                  <span
                    key={role}
                    className="border border-white/12 bg-white/[0.03] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-chrome/70"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-white/12 bg-[#0a1120]/85 p-6 backdrop-blur-sm sm:p-8">
              <div className="mb-6">
                <Link to="/" aria-label="SouqTech home">
                  <LogoLockup compact />
                </Link>
              </div>
              {children}
              {footer && <div className="mt-6 border-t border-white/10 pt-5">{footer}</div>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
