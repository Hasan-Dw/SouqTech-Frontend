import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, Lock } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'

const previews: Record<string, { title: string; copy: string; code: string }> = {
  products: {
    title: 'Marketplace',
    copy: 'Filter by category, city, price and availability across every verified merchant offer.',
    code: 'PAGE / 02',
  },
  compare: {
    title: 'Price index',
    copy: 'Side-by-side comparison with price history, warranty and delivery reality.',
    code: 'PAGE / 03',
  },
  'device-finder': {
    title: 'Device finder',
    copy: 'Pick your machine, see every compatible part and how that claim was verified.',
    code: 'PAGE / 04',
  },
  merchants: {
    title: 'Merchant network',
    copy: 'The verified sellers behind the offers — their stock, their record, their cities.',
    code: 'PAGE / 05',
  },
  workshops: {
    title: 'Workshops',
    copy: 'Board-level repair, data recovery and the people who actually do the work.',
    code: 'PAGE / 06',
  },
  about: {
    title: 'About SouqTech',
    copy: 'Why a price index for Syrian technology had to exist, and how it works.',
    code: 'PAGE / 07',
  },
  contact: {
    title: 'Contact',
    copy: 'Talk to the team, request a quote or report a price that no longer matches.',
    code: 'PAGE / 08',
  },
  login: {
    title: 'Sign in',
    copy: 'Your saved hardware, comparisons and price alerts, in one place.',
    code: 'PAGE / 09',
  },
  register: {
    title: 'Create account',
    copy: 'One account for buyers, merchants and workshops.',
    code: 'PAGE / 10',
  },
  faq: {
    title: 'FAQ',
    copy: 'How verification works, what the confidence levels mean, and how prices stay current.',
    code: 'PAGE / 11',
  },
}

export function PlaceholderPage({ path }: { path: string }) {
  const key = Object.keys(previews).find((entry) => path.includes(entry))
  const preview = key ? previews[key] : undefined

  return (
    <section className="section-void noise relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-32">
      <div className="pointer-events-none absolute inset-0 grid-dark opacity-30" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/3 h-[460px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-[110px]"
        style={{ background: 'radial-gradient(circle, rgba(49,92,255,0.24), transparent 65%)' }}
        aria-hidden="true"
      />

      <div className="container-st relative z-10">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <div className="flex items-center gap-3">
              <span className="mono text-[11px] text-signal">{preview?.code ?? 'PAGE / —'}</span>
              <span className="h-px w-8 bg-white/20" />
              <span className="eyebrow text-muted">Queued for build</span>
            </div>
            <Badge tone="ember">
              <Lock size={9} /> Phase 2
            </Badge>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="pt-12"
          >
            <h1 className="display-lg text-frost">
              {preview?.title ?? 'This route'}{' '}
              <em className="serif-accent signal-text">is next.</em>
            </h1>
            <p className="mt-6 max-w-[48ch] text-[15px] leading-relaxed text-chrome/60">
              {preview?.copy ??
                'This page is part of the SouqTech build. The homepage is the current deliverable — the rest of the platform follows once it is approved.'}
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-muted/60">
              Route / {path}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/">
                  <ArrowLeft size={14} /> Back to homepage
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/products">
                  Preview marketplace <ArrowUpRight size={14} />
                </Link>
              </Button>
            </div>
          </motion.div>

          <div className="mt-14 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
            {[
              { label: 'Built', value: 'Homepage' },
              { label: 'Data', value: 'REST API' },
              { label: 'Next', value: 'Approval' },
            ].map((item) => (
              <div key={item.label}>
                <div className="micro text-muted/50">{item.label}</div>
                <div className="mt-1.5 font-display text-[13px] text-chrome/80">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
