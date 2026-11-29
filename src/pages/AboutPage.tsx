import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, Crosshair, Radio, ShieldCheck, Users } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { Reveal } from '../components/common/SectionHeader'
import { Button } from '../components/ui/button'
import { useMarketStats } from '../lib/hooks/useCatalog'
import { formatCompact } from '../lib/utils'

const pillars = [
  {
    icon: Radio,
    title: 'One index, every merchant',
    copy: 'Products are catalogued once; merchants quote against them. You compare real offers instead of hunting across a dozen chats.',
  },
  {
    icon: ShieldCheck,
    title: 'Verification with a trail',
    copy: 'Every compatibility claim carries a confidence level — lab confirmed, merchant reported, community reported, or honestly unknown.',
  },
  {
    icon: Crosshair,
    title: 'Built for the Syrian market',
    copy: 'Prices in USD, availability per city, pickup and courier reality. The index speaks the language of Damascus, Aleppo and the coast.',
  },
  {
    icon: Users,
    title: 'Merchants and workshops together',
    copy: 'The people who sell the parts also fix the machines. One platform connects the whole repair economy.',
  },
]

const timeline = [
  { year: '2025', title: 'The problem', copy: 'Tech prices in Syria lived in WhatsApp chats and word of mouth. Nobody could tell if $2,300 for a laptop was fair.' },
  { year: '2026', title: 'The index', copy: 'SouqTech catalogued products once and let verified merchants quote against a shared price index.' },
  { year: '2026', title: 'The network', copy: 'Workshops joined the platform — compatibility records now carry repair-grade knowledge, not just listings.' },
  { year: 'Next', title: 'The API', copy: 'The frontend talks to the NestJS backend through a typed services layer — no mock data at runtime.' },
]

export function AboutPage() {
  const { data: stats } = useMarketStats()

  return (
    <>
      <PageHero
        index="07"
        label="About SouqTech"
        title={
          <>
            Technology, <em className="serif-accent signal-text">decoded.</em>
          </>
        }
        description="SouqTech is a price index and compatibility network for the Syrian technology market — one place to know what things cost, who sells them, and what actually fits your machine."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Products indexed', value: stats ? formatCompact(stats.products) : '—' },
            { label: 'Verified merchants', value: stats ? String(stats.merchants) : '—' },
            { label: 'Cities covered', value: stats ? String(stats.cities) : '—' },
            { label: 'Live offers', value: stats ? formatCompact(stats.offers) : '—' },
          ].map((stat) => (
            <div key={stat.label} className="border border-white/10 bg-white/[0.02] px-4 py-3">
              <div className="mono text-xl text-frost">{stat.value}</div>
              <div className="micro mt-1 text-muted/70">{stat.label}</div>
            </div>
          ))}
        </div>
      </PageHero>

      <section className="section-void pb-24 pt-16">
        <div className="container-st">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal>
                <div className="mb-4 flex items-center gap-4">
                  <span className="mono text-[11px] text-signal">07.1</span>
                  <span className="h-px w-8 bg-white/20" />
                  <span className="eyebrow text-muted">Why we exist</span>
                </div>
                <h2 className="display-md text-frost">
                  A souq needs a <em className="serif-accent signal-text">scale.</em>
                </h2>
              </Reveal>
            </div>
            <div className="space-y-5 text-[15px] leading-relaxed text-chrome/65 lg:col-span-8">
              <Reveal delay={0.05}>
                <p>
                  Buying technology in Syria means trusting screenshots, stale price lists and
                  merchants you may never meet. A GPU that costs $700 in one district and $950 two
                  streets away is not a market — it's a fog.
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <p>
                  SouqTech was built to cut through that fog. Products are catalogued once with real
                  specifications. Merchants quote offers against that shared catalog — price,
                  availability, warranty, delivery. The index shows the spread, not just the sticker.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <p>
                  Then we added the layer nobody else had: devices. Pick your laptop and see which
                  parts actually fit it — batteries, boards, chargers — each with an honest label for
                  how sure we are. Because the most expensive mistake in this market isn't paying too
                  much. It's buying the wrong thing.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.06}>
                <div className="group h-full border border-white/10 bg-[#0a1120]/70 p-6 transition-colors hover:border-signal/30">
                  <pillar.icon size={20} className="mb-5 text-signal" strokeWidth={1.5} />
                  <h3 className="font-display text-[16px] font-medium text-frost">{pillar.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-chrome/55">{pillar.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-24">
            <Reveal>
              <div className="mb-4 flex items-center gap-4">
                <span className="mono text-[11px] text-signal">07.2</span>
                <span className="h-px w-8 bg-white/20" />
                <span className="eyebrow text-muted">The road so far</span>
              </div>
            </Reveal>
            <div className="relative ml-3 border-l border-white/12">
              {timeline.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.05}>
                  <div className="relative pb-10 pl-8 last:pb-0">
                    <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border border-signal/60 bg-void" />
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="mono text-[11px] text-signal">{item.year}</span>
                      <h3 className="font-display text-[17px] font-medium text-frost">{item.title}</h3>
                    </div>
                    <p className="mt-1.5 max-w-[58ch] text-[13px] leading-relaxed text-chrome/55">
                      {item.copy}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal className="mt-20">
            <div className="flex flex-col items-start justify-between gap-6 border border-signal/20 bg-gradient-to-r from-signal/[0.07] to-transparent p-8 md:flex-row md:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <BadgeCheck size={14} className="text-signal" />
                  <span className="eyebrow text-signal">Sell or fix with us</span>
                </div>
                <h3 className="display-md text-frost">
                  Merchants and workshops <em className="serif-accent signal-text">apply here.</em>
                </h3>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/register">
                    Create account <ArrowUpRight size={14} />
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/merchant/dashboard">Merchant dashboard</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
