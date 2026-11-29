import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { reportsService } from '../../lib/services/admin'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowUpRight, Send, ShieldCheck } from 'lucide-react'
import { LogoLockup, LogoMark } from '../brand/Logo'
import { Button } from '../ui/button'
import { Input } from '../ui/input'

const newsletterSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
})

type NewsletterValues = z.infer<typeof newsletterSchema>

const columns = [
  {
    title: 'Marketplace',
    links: [
      { label: 'All products', to: '/products' },
      { label: 'Laptops', to: '/products?category=laptops' },
      { label: 'Graphics cards', to: '/products?category=graphics-cards' },
      { label: 'Spare parts', to: '/spare-parts' },
      { label: 'Compare prices', to: '/compare' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Device finder', to: '/device-finder' },
      { label: 'Merchants', to: '/merchants' },
      { label: 'Workshops', to: '/workshops' },
      { label: 'Compatibility', to: '/device-finder' },
      { label: 'Merchant dashboard', to: '/merchant/dashboard' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About SouqTech', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Admin console', to: '/admin/dashboard' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'Favourites', to: '/account/favorites' },
      { label: 'Comparisons', to: '/account/comparisons' },
      { label: 'Settings', to: '/account/settings' },
    ],
  },
]

export function Footer() {
  const [submitted, setSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({ resolver: zodResolver(newsletterSchema) })

  const onSubmit = async (values: NewsletterValues) => {
    await reportsService.submit({
      type: 'other',
      entityType: 'newsletter',
      entityId: 'signup',
      subject: 'Newsletter signup',
      detail: `Newsletter subscription request from ${values.email}`,
    })
    setSubmitted(true)
    reset()
  }

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#060b14] text-frost">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-40 blur-[130px]"
        style={{ background: 'radial-gradient(circle, rgba(49,92,255,0.35), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 grid-dark opacity-30" aria-hidden="true" />

      <div className="container-st relative z-10 pt-16 md:pt-24">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" aria-label="SouqTech home">
              <LogoLockup />
            </Link>
            <p className="mt-6 max-w-[34ch] text-[14px] leading-relaxed text-chrome/55">
              One product. Every merchant. A price you can actually verify. SouqTech is the
              technology market, decoded for Syria.
            </p>

            <div className="mt-7">
              <div className="mb-3 flex items-center gap-2">
                <Send size={12} className="text-signal" />
                <span className="eyebrow text-muted">The signal / weekly</span>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="flex gap-2">
                  <Input
                    {...register('email')}
                    type="email"
                    placeholder="you@domain.com"
                    aria-label="Email address"
                    aria-invalid={Boolean(errors.email)}
                    className="h-11 flex-1 border-white/15 bg-white/[0.03] text-[11px]"
                  />
                  <Button type="submit" size="md" disabled={isSubmitting} className="shrink-0">
                    {isSubmitting ? 'Sending' : 'Join'}
                  </Button>
                </div>
                <div className="mt-2 min-h-[18px]" aria-live="polite">
                  {errors.email && (
                    <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-ember">
                      {errors.email.message}
                    </p>
                  )}
                  {submitted && !errors.email && (
                    <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-signal">
                      You're on the list. Watch your inbox.
                    </p>
                  )}
                </div>
              </form>
            </div>

            <div className="mt-6 flex items-center gap-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SouqTech on GitHub"
                className="flex h-9 w-9 items-center justify-center border border-white/12 text-muted transition-colors hover:border-signal/40 hover:text-signal"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                  <path d="M12 .7A11.3 11.3 0 0 0 .7 12a11.3 11.3 0 0 0 7.7 10.7c.6.1.8-.2.8-.5v-2c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-3 0 0 1-.3 3.1 1.2a10.8 10.8 0 0 1 5.6 0c2.1-1.5 3.1-1.2 3.1-1.2.6 1.6.2 2.7.1 3 .7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5.1 5.5.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5A11.3 11.3 0 0 0 23.3 12 11.3 11.3 0 0 0 12 .7Z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SouqTech on Instagram"
                className="flex h-9 w-9 items-center justify-center border border-white/12 text-muted transition-colors hover:border-signal/40 hover:text-signal"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SouqTech on LinkedIn"
                className="flex h-9 w-9 items-center justify-center border border-white/12 text-muted transition-colors hover:border-signal/40 hover:text-signal"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4v11H3v-11Zm7 0h3.8v1.6h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.76v5.59h-4v-4.96c0-1.18-.02-2.7-1.7-2.7-1.7 0-1.96 1.28-1.96 2.61v5.05h-4v-11Z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="eyebrow mb-5 text-chrome/80">{column.title}</h3>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.label}`}>
                      <Link
                        to={link.to}
                        className="group inline-flex items-center gap-1 font-sans text-[12px] text-muted transition-colors hover:text-frost"
                      >
                        {link.label}
                        <ArrowUpRight
                          size={10}
                          className="opacity-0 transition-opacity group-hover:opacity-100"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 py-8 md:grid-cols-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="micro text-muted/60">Damascus</span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span className="micro text-muted/60">Aleppo</span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span className="micro text-muted/60">Latakia</span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span className="micro text-muted/60">Homs</span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span className="micro text-muted/60">Tartus</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 md:justify-end">
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-signal/70">
              <ShieldCheck size={11} /> Verified network
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ember/80">
              Live data
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
              © 2026 SouqTech
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden border-t border-white/10 pt-8">
          <div className="flex items-start justify-between gap-6">
            <div className="font-display text-[clamp(3.6rem,14.5vw,13rem)] font-medium leading-[0.72] tracking-[-0.065em] outline-text select-none">
              SOUQTECH
            </div>
            <div className="hidden shrink-0 flex-col items-end gap-2 pt-2 sm:flex">
              <LogoMark className="h-7 w-7 opacity-50" />
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-muted/50">
                سوق التقنية
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 py-4">
            <span className="micro text-muted/45">
              Built as a frontend concept · React / TypeScript / Motion / GSAP
            </span>
            <div className="flex gap-4">
              <Link to="/about" className="micro text-muted/50 transition-colors hover:text-frost">
                Privacy
              </Link>
              <Link to="/about" className="micro text-muted/50 transition-colors hover:text-frost">
                Terms
              </Link>
              <Link to="/contact" className="micro text-muted/50 transition-colors hover:text-frost">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
