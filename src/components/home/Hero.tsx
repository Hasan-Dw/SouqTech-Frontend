import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { ArrowUpRight, ScanLine, ShieldCheck } from 'lucide-react'
import { gsap } from '../../lib/gsap'
import { useIsTouch, usePrefersReducedMotion } from '../../lib/hooks/useMediaQuery'
import { useMarketStats } from '../../lib/hooks/useCatalog'
import DecryptedText from '../reactbits/DecryptedText'
import CountUp from '../reactbits/CountUp'
import Magnet from '../reactbits/Magnet'
import { Button } from '../ui/button'
import { SignalField } from './SignalField'

const statLabels = [
  { key: 'products', label: 'Products indexed' },
  { key: 'merchants', label: 'Verified merchants' },
  { key: 'cities', label: 'Syrian cities' },
  { key: 'offers', label: 'Live offers' },
] as const

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const reduce = usePrefersReducedMotion()
  const isTouch = useIsTouch()
  const { data: stats } = useMarketStats()

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const springX = useSpring(pointerX, { stiffness: 60, damping: 18, mass: 0.6 })
  const springY = useSpring(pointerY, { stiffness: 60, damping: 18, mass: 0.6 })
  const imageX = useTransform(springX, [-1, 1], [-14, 14])
  const imageY = useTransform(springY, [-1, 1], [-10, 10])
  const glowX = useTransform(springX, [-1, 1], [22, -22])
  const glowY = useTransform(springY, [-1, 1], [16, -16])

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return undefined

    const context = gsap.context(() => {
      if (reduce) return

      const timeline = gsap.timeline({ defaults: { ease: 'expo.out' } })
      timeline
        .from('.hero-aurora', { opacity: 0, duration: 1.5 }, 0)
        .from('.hero-grid', { opacity: 0, duration: 1.2 }, 0.1)
        .from('.hero-eyebrow', { opacity: 0, y: 10, duration: 0.65 }, 0.2)
        .from('.hero-line-inner', { yPercent: 112, duration: 1.05, stagger: 0.09 }, 0.3)
        .from('.hero-lead', { opacity: 0, y: 18, duration: 0.8 }, 0.62)
        .from('.hero-cta', { opacity: 0, y: 16, duration: 0.7, stagger: 0.08 }, 0.78)
        .from('.hero-device', { opacity: 0, y: 46, scale: 1.055, duration: 1.35 }, 0.42)
        .from('.hero-chip', { opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }, 1.0)
        .from('.hero-bottom', { opacity: 0, y: 16, duration: 0.7 }, 1.12)

      gsap.to('.hero-device-parallax', {
        y: 120,
        scale: 0.945,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      })

      gsap.to('.hero-copy', {
        y: -64,
        opacity: 0.28,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      })

      gsap.to('.hero-grid', {
        y: 42,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      })
    }, element)

    return () => context.revert()
  }, [reduce])

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || isTouch) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 2)
    pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * 2)
  }

  const resetPointer = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <section
      ref={root}
      id="hero"
      data-telemetry
      className="section-void noise relative min-h-[100svh] overflow-hidden pb-10 pt-[106px] sm:pt-[116px] lg:pt-[124px]"
      aria-labelledby="hero-title"
    >
      <div className="hero-grid pointer-events-none absolute inset-0 grid-dark opacity-55" aria-hidden="true" />
      <div
        className="hero-aurora pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(52% 46% at 18% 28%, rgba(49,92,255,0.26) 0%, transparent 62%), radial-gradient(44% 40% at 82% 26%, rgba(0,229,255,0.17) 0%, transparent 62%), radial-gradient(38% 34% at 64% 78%, rgba(255,157,66,0.14) 0%, transparent 66%), radial-gradient(32% 30% at 88% 84%, rgba(122,92,255,0.2) 0%, transparent 68%)',
        }}
      />
      <SignalField className="absolute inset-0 z-[1] opacity-70" />

      <div
        className="pointer-events-none absolute inset-x-0 top-[88px] z-[2] h-px bg-gradient-to-r from-transparent via-white/12 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 z-[2] h-full w-px -translate-x-1/2 bg-white/[0.035]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[2] h-24 bg-gradient-to-t from-void to-transparent"
        aria-hidden="true"
      />

      <div className="container-st relative z-10 flex min-h-[calc(100svh-124px)] flex-col justify-between">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="hero-copy relative z-10 lg:col-span-7">
            <div className="hero-eyebrow flex flex-wrap items-center gap-3">
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="absolute h-2 w-2 rounded-full bg-signal/25 pulse-dot" />
                <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              </span>
              <DecryptedText
                text="SOUQTECH / MARKET SIGNAL 001 — DAMASCUS"
                speed={38}
                maxIterations={18}
                sequential
                revealDirection="start"
                animateOn="view"
                parentClassName="eyebrow text-signal/80"
                className="text-signal/90"
                encryptedClassName="text-signal/35"
                scrambleColor="#00E5FF"
              />
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-muted/60 sm:inline">
                Live
              </span>
            </div>

            <h1 id="hero-title" className="display-xl mt-6 text-frost">
              <span className="block overflow-hidden pb-1">
                <span className="hero-line-inner block">The real price</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="hero-line-inner block">
                  of <em className="serif-accent signal-text">next.</em>
                </span>
              </span>
            </h1>

            <p className="hero-lead mt-6 max-w-[46ch] text-[15px] leading-relaxed text-chrome/65 sm:text-[16px]">
              One product. Every verified merchant. A price you can actually check. SouqTech
              indexes the technology market across Syria — from flagship laptops to the exact
              fan your machine is missing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="hero-cta">
                <Magnet padding={90} magnetStrength={0.32} maxOffset={16} disabled={reduce || isTouch}>
                  <Button asChild size="lg">
                    <Link to="/products">
                      Explore the market <ArrowUpRight size={15} />
                    </Link>
                  </Button>
                </Magnet>
              </div>
              <div className="hero-cta">
                <Button asChild variant="ghost" size="lg">
                  <Link to="/device-finder">
                    <ScanLine size={15} /> Find my device
                  </Link>
                </Button>
              </div>
            </div>

            <div className="hero-cta mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {['AH', 'AT', 'LD'].map((monogram) => (
                  <span
                    key={monogram}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-deep font-mono text-[8px] tracking-[0.06em] text-chrome/70"
                  >
                    {monogram}
                  </span>
                ))}
                <span className="flex h-7 items-center rounded-full border border-signal/25 bg-signal/10 px-2 font-mono text-[8px] uppercase tracking-[0.1em] text-signal">
                  +83
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                <ShieldCheck size={11} className="text-signal/80" />
                86 verified merchants · 4,800 offers
              </div>
            </div>
          </div>

          <div
            className="hero-stage relative lg:col-span-5"
            onPointerMove={handlePointerMove}
            onPointerLeave={resetPointer}
          >
            <motion.div
              style={{ x: glowX, y: glowY }}
              className="pointer-events-none absolute -inset-8 rounded-full opacity-60 blur-[70px]"
              aria-hidden="true"
            >
              <div className="h-full w-full bg-[radial-gradient(circle,rgba(0,229,255,0.24),rgba(49,92,255,0.18)_40%,transparent_70%)]" />
            </motion.div>

            <div className="hero-device-parallax relative">
              <div className="hero-device relative">
                <div className="clip-corner relative border border-white/12 bg-[#050912]/70 p-2 shadow-[0_40px_120px_-40px_rgba(0,229,255,0.28)]">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#050912]">
                    <motion.div style={{ x: imageX, y: imageY }} className="absolute -inset-4">
                      <img
                        src="/media/hero-laptop.jpg"
                        alt="A high-performance laptop glowing with a chromatic display in a dark studio"
                        className="hero-device-mask h-full w-full object-cover opacity-95 mix-blend-screen contrast-[1.05] saturate-[0.95]"
                        fetchPriority="high"
                      />
                    </motion.div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050912] via-transparent to-[#050912]/25" />
                    <div className="scanline" />

                    <span className="absolute left-3 top-3 h-3 w-3 border-l border-t border-signal/60" aria-hidden="true" />
                    <span className="absolute right-3 top-3 h-3 w-3 border-r border-t border-signal/60" aria-hidden="true" />
                    <span className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-signal/60" aria-hidden="true" />
                    <span className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-signal/60" aria-hidden="true" />

                    <div className="hero-chip absolute right-3 top-3 border border-white/12 bg-[#050912]/85 p-3 backdrop-blur-md sm:right-4 sm:top-4">
                      <div className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-ember pulse-dot" />
                        <span className="micro text-muted">Lowest offer</span>
                      </div>
                      <div className="mono mt-1 text-[1.15rem] font-medium leading-none text-frost">
                        $2,349
                      </div>
                      <div className="micro mt-1.5 text-muted/70">Verified / Damascus</div>
                    </div>

                    <div className="hero-chip absolute bottom-3 left-3 border border-white/12 bg-[#050912]/85 p-3 backdrop-blur-md">
                      <div className="micro text-muted">Price spread</div>
                      <div className="mono mt-1 text-[1.05rem] leading-none text-ember">13.3%</div>
                      <div className="micro mt-1.5 text-muted/70">6 merchants</div>
                    </div>

                    <div className="absolute bottom-3 right-3 hidden items-center gap-2 sm:flex">
                      <span className="micro text-white/50">ST-LP-001</span>
                      <span className="h-1 w-1 rounded-full bg-white/25" />
                      <span className="micro text-white/50">2025</span>
                    </div>
                  </div>
                </div>

                <div className="hero-chip mt-3 flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-white/[0.025] px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                    <span className="micro text-chrome/75">ROG Zephyrus G16</span>
                    <span className="micro text-muted/60">RTX 5080 · 240Hz OLED</span>
                  </div>
                  <span className="micro text-signal/80">6 offers verified</span>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute -left-6 top-1/2 hidden -translate-y-1/2 xl:block">
              <span className="vertical-rl micro text-muted/40">OPTICAL / SIGNAL / 001</span>
            </div>
          </div>
        </div>

        <div className="hero-bottom mt-12 border-t border-white/10 pt-5 sm:mt-16">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
            {statLabels.map((stat, index) => (
              <div
                key={stat.key}
                className={`flex flex-col gap-1 ${index > 0 ? 'sm:border-l sm:border-white/10 sm:pl-5' : ''}`}
              >
                <span className="micro text-muted">{stat.label}</span>
                <span className="mono text-[1.35rem] font-medium leading-none text-frost">
                  <CountUp
                    to={stats?.[stat.key] ?? 0}
                    duration={1.8}
                    separator=","
                    className="mono"
                  />
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-4">
            <div className="flex items-center gap-4">
              <span className="micro text-muted/60">34.8021°N / 38.9968°E</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span className="micro text-muted/60">Updated 4 min ago</span>
            </div>
            <div className="hidden items-center gap-3 lg:flex">
              <span className="micro text-muted/60">Scroll to decode</span>
              <span className="relative block h-8 w-px overflow-hidden bg-white/10">
                <motion.span
                  className="absolute left-0 top-0 h-3 w-px bg-signal"
                  animate={reduce ? undefined : { y: [0, 32, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      <span
        className="pointer-events-none absolute -bottom-8 right-[-2%] z-0 select-none font-serif text-[24vw] leading-none text-white/[0.025]"
        aria-hidden="true"
        dir="rtl"
      >
        سوق
      </span>
    </section>
  )
}
