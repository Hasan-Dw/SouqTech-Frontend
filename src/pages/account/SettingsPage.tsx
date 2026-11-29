import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Toggle } from '../../components/common/Form'
import { Button } from '../../components/ui/button'
import { customerNav } from './AccountPage'
import { useAuthStore } from '../../store/useAuthStore'
import { useMarketStore } from '../../store/useMarketStore'
import { useProfileStore } from '../../store/useProfileStore'

export function SettingsPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const clearCompare = useMarketStore((state) => state.clearCompare)
  const { profile, updateProfile } = useProfileStore()
  const [confirmClear, setConfirmClear] = useState(false)
  const [cleared, setCleared] = useState(false)

  return (
    <DashboardShell
      nav={customerNav}
      eyebrow="Customer account"
      title="Settings"
      subtitle="Preferences and data controls"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">AC / 06</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Preferences</span>
        </div>
        <h1 className="display-md text-frost">
          Account <em className="serif-accent signal-text">settings.</em>
        </h1>
      </div>

      <div className="grid max-w-3xl gap-6">
        <section className="border border-white/10 bg-[#0a1120]/80 p-6">
          <h2 className="mb-4 font-display text-[16px] text-frost">Notifications</h2>
          <div className="space-y-2.5">
            <Toggle
              checked={profile.priceAlerts}
              onChange={(value) => updateProfile({ priceAlerts: value })}
              label="Price drop alerts"
              hint="Email when a favourited product drops below its index floor."
            />
            <Toggle
              checked={profile.newsletter}
              onChange={(value) => updateProfile({ newsletter: value })}
              label="The Signal newsletter"
              hint="Weekly market digest — new devices, price moves, merchant spots."
            />
            <Toggle
              checked={profile.weeklyDigest}
              onChange={(value) => updateProfile({ weeklyDigest: value })}
              label="Weekly comparison digest"
              hint="A Monday summary of your comparison queue."
            />
          </div>
        </section>

        <section className="border border-white/10 bg-[#0a1120]/80 p-6">
          <h2 className="mb-4 font-display text-[16px] text-frost">Session</h2>
          <div className="flex flex-wrap items-center gap-3">
            {user ? (
              <>
                <span className="border border-signal/25 bg-signal/[0.06] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-signal">
                  Signed in as {user.email}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                >
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <span className="border border-white/15 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Guest session — data stays in this browser
                </span>
                <Button asChild size="sm" variant="ghost">
                  <a href="/login">Sign in</a>
                </Button>
                <Button asChild size="sm">
                  <a href="/register">Create account</a>
                </Button>
              </>
            )}
          </div>
        </section>

        <section className="border border-ember/20 bg-ember/[0.04] p-6">
          <h2 className="mb-2 flex items-center gap-2 font-display text-[16px] text-frost">
            <AlertTriangle size={15} className="text-ember" /> Danger zone
          </h2>
          <p className="mb-4 text-[12.5px] leading-relaxed text-chrome/55">
            Clearing local data removes favourites and comparisons from this browser. Your account
            profile stays until you sign out.
          </p>
          {!confirmClear ? (
            <Button variant="ghost" size="sm" onClick={() => setConfirmClear(true)}>
              Clear local market data
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="signal"
                size="sm"
                onClick={() => {
                  clearCompare()
                  localStorage.removeItem('souqtech-market')
                  setConfirmClear(false)
                  setCleared(true)
                  setTimeout(() => setCleared(false), 2500)
                }}
              >
                Confirm clear
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmClear(false)}>
                Cancel
              </Button>
              {cleared && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-signal"
                >
                  <CheckCircle2 size={13} /> Cleared
                </motion.span>
              )}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
