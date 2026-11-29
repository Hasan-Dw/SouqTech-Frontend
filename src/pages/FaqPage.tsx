import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { Reveal } from '../components/common/SectionHeader'
import { cn } from '../lib/utils'

const faqs = [
  {
    q: 'How does the price index work?',
    a: 'Products are catalogued once. Verified merchants submit offers against that catalog — price, availability, warranty and delivery. The index shows the lowest verified offer and the spread between merchants, so you can see whether a price is actually competitive.',
  },
  {
    q: 'What do the compatibility labels mean?',
    a: 'CONFIRMED means the SouqTech lab physically tested the pairing. MERCHANT_REPORTED means at least three verified merchants agree it works. COMMUNITY_REPORTED means device owners reported it and independent review is pending. UNKNOWN means we have no reliable data — check with the merchant before buying.',
  },
  {
    q: 'Are the prices real?',
    a: 'Prices come live from verified merchant offers in the SouqTech index. The lowest eligible offer is shown as the index floor; each product page lists every merchant quote so you can compare before buying.',
  },
  {
    q: 'How do I become a verified merchant?',
    a: 'Create an account with the merchant role, then submit your storefront through the merchant dashboard. The admin team reviews business registration and premises before the verified badge appears on your offers.',
  },
  {
    q: 'Can workshops list services here?',
    a: 'Yes. Workshops get their own profiles with service menus, turnaround times and warranty terms. Several also sell the spare parts they install — the parts index links straight back to the device they fit.',
  },
  {
    q: 'What happens if a listed price is wrong?',
    a: 'Use the report option on any product or merchant page, or contact us directly. Verified reports are reviewed by the admin team and can flag offers for re-checking. Price mismatches are the most common report and the fastest to resolve.',
  },
  {
    q: 'Do you deliver across Syria?',
    a: 'Delivery depends on the merchant — each offer shows its delivery window and whether pickup is same-day. Damascus, Aleppo, Latakia, Homs and Tartus all have active storefronts in the network.',
  },
  {
    q: 'Is my data safe?',
    a: 'The demo frontend stores favourites, comparisons and profile data only in your browser\'s local storage. No accounts are transmitted anywhere in this build. When the API connects, authentication follows standard token-based security.',
  },
]

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <>
      <PageHero
        index="11"
        label="FAQ"
        title={
          <>
            Answers, <em className="serif-accent signal-text">straight.</em>
          </>
        }
        description="How the index works, what the confidence labels mean, and what to do when something looks off."
      />

      <section className="section-void pb-24 pt-12">
        <div className="container-st">
          <div className="mx-auto max-w-3xl">
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {faqs.map((faq, index) => {
                const open = openIndex === index
                return (
                  <Reveal key={faq.q} delay={index * 0.04} y={16}>
                    <div>
                      <button
                        type="button"
                        onClick={() => setOpenIndex(open ? null : index)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-6 py-5 text-left"
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="mono text-[10px] text-signal/70">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={cn(
                              'font-display text-[16px] font-medium transition-colors',
                              open ? 'text-frost' : 'text-chrome/75 hover:text-frost',
                            )}
                          >
                            {faq.q}
                          </span>
                        </span>
                        <motion.span
                          animate={{ rotate: open ? 45 : 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center border transition-colors',
                            open ? 'border-signal/50 bg-signal/10 text-signal' : 'border-white/15 text-muted',
                          )}
                        >
                          <Plus size={14} />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="max-w-[62ch] pb-6 pl-9 text-[14px] leading-relaxed text-chrome/60">
                              {faq.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Reveal>
                )
              })}
            </div>

            <Reveal delay={0.1} className="mt-10">
              <div className="border border-white/10 bg-[#0a1120]/70 p-6 text-center">
                <p className="font-display text-[15px] text-chrome/75">
                  Still unsure?{' '}
                  <Link to="/contact" className="text-signal hover:underline">
                    Ask us directly
                  </Link>
                  .
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
