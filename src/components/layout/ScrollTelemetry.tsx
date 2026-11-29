import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'

const sections = [
  { id: 'hero', code: '00', label: 'Signal' },
  { id: 'categories', code: '01', label: 'Index' },
  { id: 'featured', code: '02', label: 'Objects' },
  { id: 'compare', code: '03', label: 'Prices' },
  { id: 'devices', code: '04', label: 'Compat' },
  { id: 'network', code: '05', label: 'Network' },
  { id: 'closing', code: '06', label: 'End' },
]

export function ScrollTelemetry() {
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  const [active, setActive] = useState('hero')

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => Boolean(element))

    if (elements.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActive(visible.target.id)
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0.05, 0.2, 0.5] },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <aside
      className="pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 xl:flex"
      aria-label="Page progress"
    >
      <span className="micro text-muted/70">SYS / SCROLL</span>
      <div className="relative h-36 w-px bg-white/10">
        <motion.div
          style={{ scaleY: progress }}
          className="absolute inset-0 origin-top bg-gradient-to-b from-signal via-electric to-ember"
        />
      </div>
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="group flex items-center gap-2"
            aria-current={active === section.id ? 'true' : undefined}
          >
            <span
              className={`font-mono text-[8px] tracking-[0.1em] transition-colors ${
                active === section.id ? 'text-signal' : 'text-muted/50 group-hover:text-chrome'
              }`}
            >
              {section.code}
            </span>
            <span
              className={`h-px transition-all duration-300 ${
                active === section.id ? 'w-5 bg-signal' : 'w-2 bg-white/20 group-hover:w-4'
              }`}
            />
            <span
              className={`font-mono text-[8px] uppercase tracking-[0.1em] transition-colors ${
                active === section.id ? 'text-frost' : 'text-muted/40 group-hover:text-chrome'
              }`}
            >
              {section.label}
            </span>
          </a>
        ))}
      </div>
      <div className="mt-2 text-right">
        <div className="font-mono text-[8px] tracking-[0.1em] text-muted/45">34.8021°N</div>
        <div className="font-mono text-[8px] tracking-[0.1em] text-muted/45">38.9968°E</div>
      </div>
    </aside>
  )
}
