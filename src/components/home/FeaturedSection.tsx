import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, MoveUpRight, TrendingDown } from 'lucide-react'
import { useFeaturedProducts, useMarketStats } from '../../lib/hooks/useCatalog'
import { availabilityMeta, cn, formatPrice, toneDot } from '../../lib/utils'
import TiltedCard from '../reactbits/TiltedCard'
import GlareHover from '../reactbits/GlareHover'
import CountUp from '../reactbits/CountUp'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { DataNote, Skeleton } from '../common/Primitives'
import { CompareButton, FavoriteButton } from '../common/ProductActions'
import { SectionHeader } from '../common/SectionHeader'
import type { Product } from '../../types'

function MiniProductCard({ product, index }: { product: Product; index: number }) {
  const reduce = useReducedMotion()
  const availability = availabilityMeta[product.availability]

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <GlareHover
        width="100%"
        background="#0b1322"
        borderColor="rgba(255,255,255,0.12)"
        borderRadius="2px"
        glareColor="#00E5FF"
        glareOpacity={0.16}
        glareAngle={-30}
        variant="sheen"
        transitionDuration={850}
        style={{ display: 'block' }}
      >
        <div className="flex h-[212px]">
          <div className="relative w-[43%] shrink-0 overflow-hidden border-r border-white/10 bg-deep">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover opacity-85 transition-transform duration-700 hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1322]/80 to-transparent" />
            <div className="absolute left-2.5 top-2.5">
              <Badge tone={availability.tone}>
                <span className={cn('h-1 w-1 rounded-full', toneDot[availability.tone])} />
                {availability.label}
              </Badge>
            </div>
            <span className="absolute bottom-2 left-2.5 micro text-white/45">{product.catalogCode}</span>
          </div>

          <div className="flex min-w-0 flex-1 flex-col p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="mono text-[9px] uppercase tracking-[0.14em] text-signal/80">
                {product.brand}
              </span>
              <div className="flex gap-1">
                <FavoriteButton productId={product.id} className="h-7 w-7 px-0" />
                <CompareButton productId={product.id} comparisonGroup={product.comparisonGroup ?? product.category} className="h-7 w-7 px-0" />
              </div>
            </div>
            <Link to={`/products/${product.slug}`} className="group/title mt-2 block">
              <h3 className="line-clamp-2 font-display text-[1.02rem] font-medium leading-[1.15] tracking-[-0.02em] text-frost transition-colors group-hover/title:text-signal">
                {product.name}
              </h3>
            </Link>
            <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted">
              {product.specs.slice(0, 2).map((spec) => spec.value).join(' · ')}
            </p>
            <div className="mt-auto flex items-end justify-between gap-2 pt-3">
              <div>
                <div className="micro text-muted/70">From</div>
                <div className="mono text-[1.05rem] leading-none text-frost">
                  {formatPrice(product.priceFrom)}
                </div>
              </div>
              <Link
                to={`/products/${product.slug}`}
                aria-label={`View ${product.name}`}
                className="flex h-8 w-8 items-center justify-center border border-white/12 text-muted transition-colors hover:border-signal/40 hover:text-signal"
              >
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </GlareHover>
    </motion.article>
  )
}

function FeatureCard({ product }: { product: Product }) {
  const availability = availabilityMeta[product.availability]

  return (
    <TiltedCard
      imageSrc={product.image}
      altText={product.name}
      containerWidth="100%"
      containerHeight="clamp(460px, 52vw, 640px)"
      imageWidth="100%"
      imageHeight="100%"
      rotateAmplitude={6}
      scaleOnHover={1.008}
      showTooltip={false}
      glare={0.5}
      glareColor="#00E5FF"
      shadow={0.35}
      radius={2}
      className="w-full"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050912] via-[#050912]/30 to-[#050912]/10" />
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 md:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="ember">{product.badge ?? "Editor's pick"}</Badge>
            <Badge tone={availability.tone}>
              <span className={cn('h-1 w-1 rounded-full', toneDot[availability.tone])} />
              {availability.label}
            </Badge>
          </div>
          <div className="pointer-events-auto flex items-center gap-2">
            <FavoriteButton productId={product.id} />
            <CompareButton productId={product.id} comparisonGroup={product.comparisonGroup ?? product.category} />
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="mono text-[10px] uppercase tracking-[0.16em] text-signal">
              {product.brand}
            </span>
            <span className="h-1 w-1 rounded-full bg-white/25" />
            <span className="micro text-white/50">{product.catalogCode}</span>
          </div>
          <h3 className="display-md max-w-[16ch] text-frost">{product.name}</h3>
          <p className="mt-3 max-w-[44ch] text-[13px] leading-relaxed text-chrome/60">
            {product.summary}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {product.specs.map((spec) => (
              <span
                key={spec.label}
                className="border border-white/12 bg-black/20 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-chrome/70 backdrop-blur-sm"
              >
                {spec.value}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/12 pt-4">
            <div className="flex items-end gap-6">
              <div>
                <div className="micro text-white/45">Lowest offer</div>
                <div className="mono text-[1.7rem] font-medium leading-none text-frost">
                  {formatPrice(product.priceFrom)}
                </div>
              </div>
              <div className="hidden sm:block">
                <div className="micro text-white/45">Spread</div>
                <div className="mono text-[1.05rem] leading-none text-ember">13.3%</div>
              </div>
              <div className="hidden sm:block">
                <div className="micro text-white/45">Offers</div>
                <div className="mono text-[1.05rem] leading-none text-chrome/80">
                  {product.merchantCount}
                </div>
              </div>
            </div>
            <div className="pointer-events-auto">
              <Button asChild size="md">
                <Link to={`/products/${product.slug}`}>
                  See {product.merchantCount} offers <ArrowUpRight size={14} />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </TiltedCard>
  )
}

function IndexPanel() {
  const { data: stats } = useMarketStats()
  const bars = [38, 52, 44, 61, 55, 72, 64, 81, 76, 92, 84, 96]

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden border border-white/12 bg-[#0a1120] p-5"
    >
      <div className="flex items-center justify-between">
        <span className="eyebrow text-chrome/70">The index</span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-signal">
          <span className="h-1 w-1 rounded-full bg-signal pulse-dot" /> Live
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Merchants', value: stats?.merchants ?? 0 },
          { label: 'Cities', value: stats?.cities ?? 0 },
          { label: 'Offers', value: stats?.offers ?? 0 },
        ].map((item) => (
          <div key={item.label}>
            <div className="mono text-[1.25rem] leading-none text-frost">
              <CountUp to={item.value} duration={1.6} separator="," />
            </div>
            <div className="micro mt-1.5 text-muted/70">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex h-16 items-end gap-1 border-b border-white/10 pb-1">
        {bars.map((height, index) => (
          <motion.span
            key={index}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
            style={{ height: `${height}%` }}
            className="flex-1 origin-bottom bg-gradient-to-t from-electric/20 to-signal/60"
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ember/80">
          <TrendingDown size={11} /> 90-day signal
        </span>
        <Link
          to="/compare"
          className="group inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.1em] text-chrome/60 transition-colors hover:text-signal"
        >
          Open index
          <MoveUpRight size={11} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </motion.div>
  )
}

export function FeaturedSection() {
  const { data: products = [], isLoading } = useFeaturedProducts()
  const [main, ...rest] = products

  return (
    <section
      id="featured"
      data-telemetry
      className="section-void noise py-20 md:py-28 lg:py-32"
      aria-labelledby="featured-title"
    >
      <div
        className="pointer-events-none absolute right-0 top-0 h-[500px] w-[600px] opacity-50 blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(255,157,66,0.16), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="container-st relative z-10">
        <SectionHeader
          index="02"
          label="Selected hardware"
          title={
            <span id="featured-title">
              Objects of <em className="serif-accent chrome-text">performance.</em>
            </span>
          }
          description="Not a wall of products. A short list of machines worth the money — with the offers, the spread and the details that decide it."
          action={
            <>
              <DataNote />
              <Button asChild variant="ghost" size="sm">
                <Link to="/products">
                  All products <ArrowUpRight size={13} />
                </Link>
              </Button>
            </>
          }
        />

        {isLoading || !main ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Skeleton className="h-[560px] lg:col-span-7" />
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <Skeleton className="h-[212px]" />
              <Skeleton className="h-[212px]" />
              <Skeleton className="h-[190px]" />
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <FeatureCard product={main} />
            </div>
            <div className="grid content-start gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {rest.slice(0, 2).map((product, index) => (
                <MiniProductCard key={product.id} product={product} index={index} />
              ))}
              <IndexPanel />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
