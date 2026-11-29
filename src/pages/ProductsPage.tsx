import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { ProductCard } from '../components/common/ProductCard'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Input } from '../components/ui/input'
import { Select } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { useAllProducts, useCategories } from '../lib/hooks/useCatalog'
import { categoryLabel } from '../lib/utils'
import type { Availability } from '../types'

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name' | 'rating'

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price · low to high' },
  { value: 'price-desc', label: 'Price · high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'Name A–Z' },
]

const AVAILABILITY: { value: Availability | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Any availability' },
  { value: 'IN_STOCK', label: 'In stock' },
  { value: 'LOW_STOCK', label: 'Low stock' },
  { value: 'PRE_ORDER', label: 'Pre-order' },
  { value: 'OUT_OF_STOCK', label: 'Out of stock' },
]

export function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const { data: products = [], isLoading } = useAllProducts()
  const { data: categories = [] } = useCategories()

  const category = params.get('category') ?? 'ALL'
  const brand = params.get('brand') ?? 'ALL'
  const availability = (params.get('availability') ?? 'ALL') as Availability | 'ALL'
  const sort = (params.get('sort') ?? 'featured') as SortKey
  const query = params.get('q') ?? ''

  const [searchInput, setSearchInput] = useState(query)

  const brands = useMemo(
    () => Array.from(new Set(products.map((product) => product.brand))).sort(),
    [products],
  )

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    let list = products.filter((product) => {
      if (category !== 'ALL' && product.category !== category) return false
      if (brand !== 'ALL' && product.brand !== brand) return false
      if (availability !== 'ALL' && product.availability !== availability) return false
      if (!normalized) return true
      const haystack = [
        product.name,
        product.brand,
        product.shortName,
        product.catalogCode,
        ...product.specs.map((spec) => `${spec.label} ${spec.value}`),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(normalized)
    })

    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => (a.priceFrom ?? Infinity) - (b.priceFrom ?? Infinity))
        break
      case 'price-desc':
        list = [...list].sort((a, b) => (b.priceFrom ?? -Infinity) - (a.priceFrom ?? -Infinity))
        break
      case 'rating':
        list = [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        break
      case 'name':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name))
        break
      default:
        list = [...list].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))
    }
    return list
  }, [products, category, brand, availability, sort, query])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value === 'ALL' || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const hasFilters =
    category !== 'ALL' || brand !== 'ALL' || availability !== 'ALL' || query !== '' || sort !== 'featured'

  const reset = () => {
    setSearchInput('')
    setParams({}, { replace: true })
  }

  return (
    <>
      <PageHero
        index="02"
        label="Marketplace"
        title={
          <>
            Every product.{' '}
            <em className="serif-accent signal-text">Every offer.</em>
          </>
        }
        description="Filter the catalog by category, brand, price signal and availability. Prices shown are the lowest verified merchant offer."
      />

      <section className="section-void pb-24 pt-10 md:pt-14">
        <div className="container-st">
          {/* Filter bar */}
          <div className="mb-8 border border-white/10 bg-[#0a1120]/80 p-4 backdrop-blur-sm">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  setParam('q', searchInput.trim())
                }}
                className="relative"
              >
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <Input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search name, brand, spec, code…"
                  className="h-11 pl-9 text-[12px]"
                  aria-label="Search products"
                />
              </form>
              <Select
                value={category}
                onChange={(event) => setParam('category', event.target.value)}
                aria-label="Filter by category"
              >
                <option value="ALL">All categories</option>
                {categories.map((entry) => (
                  <option key={entry.slug} value={entry.slug}>
                    {entry.name}
                  </option>
                ))}
              </Select>
              <Select
                value={brand}
                onChange={(event) => setParam('brand', event.target.value)}
                aria-label="Filter by brand"
              >
                <option value="ALL">All brands</option>
                {brands.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </Select>
              <Select
                value={availability}
                onChange={(event) => setParam('availability', event.target.value)}
                aria-label="Filter by availability"
              >
                {AVAILABILITY.map((entry) => (
                  <option key={entry.value} value={entry.value}>
                    {entry.label}
                  </option>
                ))}
              </Select>
              <Select
                value={sort}
                onChange={(event) => setParam('sort', event.target.value)}
                aria-label="Sort products"
              >
                {SORTS.map((entry) => (
                  <option key={entry.value} value={entry.value}>
                    {entry.label}
                  </option>
                ))}
              </Select>
              {hasFilters && (
                <Button type="button" variant="ghost" size="sm" onClick={reset} className="h-11">
                  <X size={13} /> Reset
                </Button>
              )}
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SlidersHorizontal size={13} className="text-signal" />
              <span className="mono text-[10px] uppercase tracking-[0.14em] text-chrome/60">
                {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
                {category !== 'ALL' && ` · ${categoryLabel(category)}`}
              </span>
            </div>
            <span className="micro text-muted/60">
              {products.length} catalogued · prices in USD
            </span>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/5]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No products match those filters."
              copy="Loosen a filter or try a different search term — try a different search term."
              action={
                <Button variant="ghost" onClick={reset}>
                  Clear all filters
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {filtered.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index % 4} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
