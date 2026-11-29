import LogoLoop from '../reactbits/LogoLoop'

const brands = [
  'ASUS',
  'NVIDIA',
  'AMD',
  'INTEL',
  'SAMSUNG',
  'LG',
  'CORSAIR',
  'MSI',
  'GIGABYTE',
  'APPLE',
  'RAZER',
  'KEYCHRON',
]

export function BrandStrip() {
  return (
    <section className="relative border-y border-white/8 bg-void py-5" aria-label="Hardware brands">
      <div className="container-st flex items-center gap-6">
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <span className="eyebrow text-muted/70">Trusted hardware</span>
          <span className="mono text-[9px] text-signal/70">12 brands</span>
        </div>
        <div className="min-w-0 flex-1">
          <LogoLoop
            logos={brands.map((brand) => ({
              node: (
                <span className="font-display text-[12px] font-medium uppercase tracking-[0.24em] text-chrome/35 transition-colors hover:text-chrome/75">
                  {brand}
                </span>
              ),
              title: brand,
              ariaLabel: brand,
            }))}
            speed={34}
            direction="left"
            logoHeight={22}
            gap={54}
            width="100%"
            fadeOut
            fadeOutColor="#080D19"
            fadeOutWidth={90}
            pauseOnHover
            scaleOnHover
            ariaLabel="Hardware brands indexed by SouqTech"
          />
        </div>
        <span className="micro hidden shrink-0 text-muted/50 lg:block">Verified offers only</span>
      </div>
    </section>
  )
}
