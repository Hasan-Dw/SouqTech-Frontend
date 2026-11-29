import { motion } from 'motion/react'
import { CheckCircle2 } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Toggle } from '../../components/common/Form'
import { merchantNav } from './context'
import { useMerchantStore } from '../../store/useMerchantStore'

const SETTINGS = [
  {
    key: 'instantQuotes',
    label: 'Instant quotes',
    hint: 'Allow buyers to request same-day price quotes on out-of-stock items.',
  },
  {
    key: 'weekendOrders',
    label: 'Weekend orders',
    hint: 'Accept and fulfil orders placed on Friday and Saturday.',
  },
  {
    key: 'priceAlerts',
    label: 'Price-change alerts',
    hint: 'Notify me when a competitor undercuts one of my offers.',
  },
  {
    key: 'publicProfile',
    label: 'Public storefront',
    hint: 'Show my merchant profile and contact details in the directory.',
  },
] as const

export function MerchantSettingsPage() {
  const { settings, setSetting } = useMerchantStore()

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Settings"
      subtitle="Storefront preferences"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 10</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Preferences</span>
        </div>
        <h1 className="display-md text-frost">
          Console <em className="serif-accent signal-text">settings.</em>
        </h1>
      </div>

      <div className="grid max-w-2xl gap-6">
        <section className="border border-white/10 bg-[#0a1120]/80 p-6">
          <h2 className="mb-4 font-display text-[16px] text-frost">Storefront behaviour</h2>
          <div className="space-y-2.5">
            {SETTINGS.map((setting) => (
              <Toggle
                key={setting.key}
                checked={settings[setting.key] ?? true}
                onChange={(value) => setSetting(setting.key, value)}
                label={setting.label}
                hint={setting.hint}
              />
            ))}
          </div>
          <motion.p
            key={Object.values(settings).join('')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-signal"
          >
            <CheckCircle2 size={13} /> Preferences saved locally
          </motion.p>
        </section>

        <section className="border border-white/10 bg-[#0a1120]/80 p-6">
          <h2 className="mb-2 font-display text-[16px] text-frost">Verification</h2>
          <p className="text-[12.5px] leading-relaxed text-chrome/55">
            Your storefront carries the verified badge. Verification status, payout details and
            team access are managed by SouqTech admin — contact support to change them.
          </p>
        </section>
      </div>
    </DashboardShell>
  )
}
