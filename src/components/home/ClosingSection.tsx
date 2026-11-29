import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles, Wrench } from 'lucide-react'
import { gsap } from '../../lib/gsap'
import { Button } from '../ui/button'
import { DataNote } from '../common/Primitives'

const paths = [
  {
    icon: ShieldCheck,
    label: 'For buyers',
    copy: 'Compare verified offers and know what fits before you spend.',
    to: '/products',
    action: 'Browse the market',
  },
  {
    icon: Sparkles,
    label: 'For merchants',
    copy: 'List stock once, reach every city, and keep your prices honest.',
    to: '/merchant/dashboard',
    action: 'Open a storefront',
  },
  {
    icon: Wrench,
    label: 'For workshops',
    copy: 'Publish your bench, your turnaround and the parts you can source.',
    to: '/workshops',
    action: 'Join the network',
  },
]

export function ClosingSection() {
  const root = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return undefined

    const context = gsap.context(() => {
      if (reduce) return
      gsap.to('.closing-orb', {
        y: -80,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      })
      gsap.to('.closing-watermark', {
        xPercent: -6,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      })
    }, element)

    return () => context.revert()
  }, [reduce])

  return (
    <section
      ref={root}
      id="closing"
      data-telemetry
      className="section-void noise relative overflow-hidden py-20 md:py-28 lg:py-36"
      aria-labelledby="closing-title"
    >
      <div className="pointer-events-none absolute inset-0 grid-dark opacity-30" aria-hidden="true" />
      <div
        className="closing-orb pointer-events-none absolute left-1/2 top-[18%] h-[520px] w-[820px] -translate-x-1/2 rounded-[50%] opacity-70 blur-[90px]"
        style={{
          background:
            'radial-gradient(closest-side, rgba(0,229,255,0.3), rgba(49,92,255,0.24) 45%, rgba(122,92,255,0.14) 68%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-[46%] h-px w-[86%] max-w-5xl -translate-x-1/2 bg-gradient-to-r from-transparent via-signal/50 to-transparent"
        aria-hidden="true"
      />

      <div className="container-st relative z-10">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <span className="mono text-[11px] text-signal">06</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="eyebrow text-muted">Final signal</span>
          </div>
          <DataNote />
        </div>

        <div className="mx-auto max-w-5xl pt-14 text-center md:pt-20">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="eyebrow text-signal/75"
          >
            The market is already moving
          </motion.p>

          <h2 id="closing-title" className="display-xl mt-6 text-balance text-frost">
            <motion.span
              initial={reduce ? false : { opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              Stop guessing.
            </motion.span>
            <motion.span
              initial={reduce ? false : { opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              Start <em className="serif-accent signal-text">sourcing.</em>
            </motion.span>
          </h2>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-7 max-w-[54ch] text-[15px] leading-relaxed text-chrome/60 sm:text-[16px]"
          >
            One account keeps your comparisons, your saved hardware and your compatibility
            checks in one place. No noise. No mystery pricing. Just the Syrian technology market,
            finally legible.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <Button asChild size="lg">
              <Link to="/register">
                Create a free account <ArrowRight size={15} />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link to="/contact">
                Talk to the team <ArrowUpRight size={15} />
              </Link>
            </Button>
          </motion.div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <span className="micro text-muted/55">No card required</span>
            <span className="h-1 w-1 rounded-full bg-white/15" />
            <span className="micro text-muted/55">Live environment</span>
            <span className="h-1 w-1 rounded-full bg-white/15" />
            <span className="micro text-muted/55">Arabic-ready by design</span>
          </div>
        </div>

        <div className="mt-16 grid gap-3 border-t border-white/10 pt-8 md:mt-20 md:grid-cols-3">
          {paths.map((path, index) => (
            <motion.div
              key={path.label}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.55, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                to={path.to}
                className="group flex h-full flex-col border border-white/10 bg-white/[0.025] p-5 transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.045]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center border border-white/12 text-signal transition-colors group-hover:border-signal/40 group-hover:bg-signal/10">
                    <path.icon size={14} />
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="text-muted transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                  />
                </div>
                <p className="mt-5 eyebrow text-chrome/80">{path.label}</p>
                <p className="mt-2 max-w-[34ch] text-[12.5px] leading-relaxed text-muted">
                  {path.copy}
                </p>
                <span className="mt-auto pt-5 font-mono text-[9px] uppercase tracking-[0.12em] text-chrome/55 transition-colors group-hover:text-signal">
                  {path.action}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none relative mt-16 overflow-hidden border-t border-white/[0.07] pt-6 md:mt-20">
        <div className="closing-watermark flex w-[110%] items-baseline gap-8 whitespace-nowrap">
          <span className="font-display text-[clamp(4rem,15vw,14rem)] font-medium leading-[0.75] tracking-[-0.06em] outline-text">
            SOUQTECH
          </span>
          <span className="font-display text-[clamp(4rem,15vw,14rem)] font-medium leading-[0.75] tracking-[-0.06em] text-white/[0.06]">
            سوق التقنية
          </span>
          <span className="font-display text-[clamp(4rem,15vw,14rem)] font-medium leading-[0.75] tracking-[-0.06em] outline-text">
            SOUQTECH
          </span>
        </div>
      </div>
    </section>
  )
}
