import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { Product } from '../../types'
import { availabilityMeta, categoryLabel, cn, formatPrice, toneDot } from '../../lib/utils'
import GlareHover from '../reactbits/GlareHover'
import { Badge } from '../ui/badge'
import { CompareButton, FavoriteButton } from './ProductActions'

export function ProductCard({
  product,
  index = 0,
  className,
}: {
  product: Product
  index?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const availability = availabilityMeta[product.availability]

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.65, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className={cn('group/card h-full', className)}
    >
      <GlareHover
        width="100%"
        height="100%"
        background="#0b1322"
        borderColor="rgba(255,255,255,0.12)"
        borderRadius="2px"
        glareColor="#00E5FF"
        glareOpacity={0.18}
        glareAngle={-35}
        glareSize={42}
        variant="streak"
        transitionDuration={900}
        style={{ display: 'block' }}
      >
        <div className="flex h-full flex-col">
          <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-deep">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover opacity-90 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.035] group-hover/card:opacity-100"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1322] via-transparent to-[#080d19]/20" />
            <div className="absolute left-3 top-3 flex items-center gap-2">
              <Badge tone={availability.tone}>
                <span className={cn('h-1 w-1 rounded-full', toneDot[availability.tone])} />
                {availability.label}
              </Badge>
            </div>
            <div className="absolute right-3 top-3 flex items-center gap-2">
              <FavoriteButton productId={product.id} />
              <CompareButton productId={product.id} comparisonGroup={product.comparisonGroup ?? product.category} />
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
              <span className="micro text-white/55">{product.catalogCode}</span>
              <span className="micro text-white/55">{categoryLabel(product.category)}</span>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="mono text-[10px] uppercase tracking-[0.16em] text-signal/80">
                {product.brand}
              </span>
              <span className="mono text-[10px] text-chrome/50">{product.released}</span>
            </div>
            <Link to={`/products/${product.slug}`} className="group/title">
              <h3 className="font-display text-[1.35rem] font-medium leading-[1.12] tracking-[-0.025em] text-frost transition-colors group-hover/title:text-signal">
                {product.name}
              </h3>
            </Link>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {product.specs.slice(0, 2).map((spec) => (
                <span
                  key={spec.label}
                  className="border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-chrome/65"
                >
                  {spec.value}
                </span>
              ))}
            </div>
            <div className="mt-auto flex items-end justify-between gap-4 pt-6">
              <div>
                <div className="micro mb-1 text-muted">Lowest offer</div>
                <div className="mono text-[1.3rem] font-medium leading-none text-frost">
                  {formatPrice(product.priceFrom)}
                </div>
                <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  {product.merchantCount} merchants
                </div>
              </div>
              <Link
                to={`/products/${product.slug}`}
                aria-label={`View ${product.name}`}
                className="flex h-10 w-10 items-center justify-center border border-white/15 text-muted transition-all duration-300 hover:border-signal/50 hover:bg-signal/10 hover:text-signal"
              >
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </GlareHover>
    </motion.article>
  )
}
