import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useCategories } from '../../lib/hooks/useCatalog'
import AccordionGallery from '../reactbits/AccordionGallery'
import { DataNote, Skeleton } from '../common/Primitives'
import { SectionHeader } from '../common/SectionHeader'
import { Reveal } from '../common/SectionHeader'
import { Button } from '../ui/button'

export function CategorySection() {
  const { data: categories = [], isLoading } = useCategories()

  return (
    <section
      id="categories"
      data-telemetry
      className="section-paper py-20 md:py-28 lg:py-32"
      aria-labelledby="categories-title"
    >
      <div className="pointer-events-none absolute inset-0 grid-light opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute right-[-4%] top-20 select-none font-display text-[22vw] leading-none text-ink/[0.035]"
        aria-hidden="true"
      >
        01
      </div>

      <div className="container-st relative z-10">
        <SectionHeader
          index="01"
          label="Category index"
          tone="light"
          title={
            <span id="categories-title">
              Explore the <em className="serif-accent text-electric">stack.</em>
            </span>
          }
          description="Eight categories, one connected market. Move through the index the way you would move through a workshop — by material, by component, by what you actually need."
          action={
            <>
              <DataNote tone="light" />
              <Button asChild variant="ghostLight" size="sm">
                <Link to="/products">
                  Full catalog <ArrowUpRight size={13} />
                </Link>
              </Button>
            </>
          }
        />

        {isLoading ? (
          <Skeleton className="h-[520px] w-full border-ink/10 bg-ink/[0.04]" />
        ) : (
          <Reveal delay={0.08} className="hidden md:block">
            <AccordionGallery
              items={categories.map((category) => ({
                image: category.image ?? '/media/category-hardware.jpg',
                label: `${category.name} / ${category.count ?? category.productCount ?? 0}`,
                link: `/products?category=${category.slug}`,
                alt: category.blurb,
              }))}
              defaultIndex={0}
              height={520}
              gap={8}
              radius={2}
              expandRatio={0.46}
              duration={0.62}
              ease="power3.out"
              parallax={0.35}
              tilt={4}
              trigger="hover"
              showLabels
              grayscale
              accentColor="#00E5FF"
              overlayColor="#080D19"
              textColor="#F1F5FA"
            />
          </Reveal>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
          <span className="micro text-ink/45">08 categories / 1,240 products / 214 devices</span>
          <span className="micro text-ink/45">Updated 4 min ago</span>
        </div>

        {!isLoading && (
          <div className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 no-scrollbar md:hidden">
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={`/products?category=${category.slug}`}
                className="group relative aspect-[3/4] w-[76%] min-w-[76%] snap-start overflow-hidden border border-ink/10 bg-ink/5"
              >
                <img
                  src={category.image ?? '/media/category-hardware.jpg'}
                  alt={category.blurb ?? category.name}
                  loading="lazy"
                  className="h-full w-full object-cover grayscale transition-[transform,filter] duration-700 group-hover:scale-105 group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080d19] via-[#080d19]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="micro text-signal">{(category.code ?? category.slug).slice(0, 4).toUpperCase()}</span>
                    <span className="micro text-white/60">{category.count ?? category.productCount ?? 0} products</span>
                  </div>
                  <h3 className="font-display text-[1.7rem] font-medium leading-none tracking-[-0.03em] text-white">
                    {category.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-white/55">
                    {category.blurb}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-signal">
                    Browse <ArrowRight size={11} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
