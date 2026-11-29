import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { LogOut, Menu } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/utils'
import { useAuthStore } from '../../store/useAuthStore'
import { LogoMark } from '../brand/Logo'
import { Button } from '../ui/button'

export interface DashNavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

interface DashboardShellProps {
  nav: DashNavItem[]
  eyebrow: string
  title: string
  subtitle?: string
  children: ReactNode
  headerExtra?: ReactNode
}

export function DashboardShell({
  nav,
  eyebrow,
  title,
  subtitle,
  children,
  headerExtra,
}: DashboardShellProps) {
  const [open, setOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/" className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <LogoMark className="h-7 w-7" />
        <div>
          <div className="font-display text-[15px] font-medium tracking-[-0.02em] text-frost">
            SouqTech
          </div>
          <div className="micro text-signal/80">{eyebrow}</div>
        </div>
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={`${eyebrow} navigation`}>
        <ul className="space-y-1">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 border-l-2 px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors',
                    isActive
                      ? 'border-signal bg-signal/[0.07] text-frost'
                      : 'border-transparent text-muted hover:border-white/25 hover:bg-white/[0.03] hover:text-chrome',
                  )
                }
              >
                <item.icon size={15} strokeWidth={1.7} className="shrink-0" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-4">
        {user && (
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border border-signal/30 bg-signal/10 font-display text-[12px] text-signal">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-[12px] text-frost">{user.name}</div>
              <div className="truncate font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
                {user.role}
              </div>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start"
          onClick={() => {
            logout()
            setOpen(false)
          }}
        >
          <LogOut size={13} /> Sign out
        </Button>
      </div>
    </div>
  )

  return (
    <div className="section-void min-h-svh bg-void">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-white/10 bg-[#070c16] lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-[#04070d]/70 backdrop-blur-sm lg:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-white/10 bg-[#070c16] lg:hidden"
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-[#060b14]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-9 w-9 items-center justify-center border border-white/12 text-muted lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={15} />
            </button>
            <div>
              <div className="font-display text-[15px] font-medium text-frost">{title}</div>
              {subtitle && <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">{subtitle}</div>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {headerExtra}
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
