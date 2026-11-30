import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { ProductCard } from '../components/common/ProductCard'
import { EmptyState } from '../components/common/EmptyState'
import { Skeleton } from '../components/common/Primitives'
import { Pagination } from '../components/common/Pagination'
import { Input } from '../components/ui/input'
import { Select } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { useCatalogBrands, useCategories, useProductSearch } from '../lib/hooks/useCatalog'
import { useDebouncedValue } from '../lib/hooks/useDebouncedValue'
import { categoryLabel } from '../lib/utils'
import type { Availability, Product } from '../types'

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

const PAGE_SIZE = 12

// The backend ProductSort enum only supports relevance/price_asc/price_desc/newest.
// 'name' and 'rating' are applied to the current page client-side as a fallback.
const BACKEND_SORT: Record<SortKey, 'relevance' | 'price_asc' | 'price_desc'> = {
  featured: 'relevance',
  'price-asc': 'price_asc',
  'price-desc': 'price_desc',
  name: 'relevance',
  rating: 'relevance',
}

// Backend availability is binary (available/unavailable) at offer level.
function toBackendAvailability(value: Availability | 'ALL') {
  if (value === 'ALL') return undefined
  return value === 'OUT_OF_STOCK' ? ('unavailable' as const) : ('available' as const)
}

function sortPage(products: Product[], sort: SortKey): Product[] {
  const list = [...products]
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => (a.priceFrom ?? Infinity) - (b.priceFrom ?? Infinity))
    case 'price-desc':
      return list.sort((a, b) => (b.priceFrom ?? -Infinity) - (a.priceFrom ?? -Infinity))
    case 'rating':
      return list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return list
  }
}

export function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const { data: categories = [] } = useCategories()
  const { data: brands = [] } = useCatalogBrands()

  const category = params.get('category') ?? 'ALL'
  const brand = params.get('brand') ?? 'ALL'
  const availability = (params.get('availability') ?? 'ALL') as Availability | 'ALL'
  const sort = (params.get('sort') ?? 'featured') as SortKey
  const query = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)

  const [searchInput, setSearchInput] = useState(query)
  const debouncedQuery = useDebouncedValue(query)

  const categoryId = useMemo(() => {
    if (category === 'ALL') return undefined
    return categories.find((entry) => entry.slug === category)?.id
  }, [categories, category])

  const { data: result, isLoading, isFetching, isError, error, refetch } = useProductSearch({
    q: debouncedQuery || undefined,
    categoryId,
    brand: brand === 'ALL' ? undefined : brand,
    sort: BACKEND_SORT[sort],
    availability: toBackendAvailability(availability),
    page,
    limit: PAGE_SIZE,
  })

  const products = useMemo(
    () => sortPage(result?.data ?? [], sort),
    [result, sort],
  )
  const total = result?.total ?? 0
  const totalPages = result?.totalPages ?? 1

  const setParam = (key: string, value: string, { resetPage = true } = {}) => {
    const next = new URLSearchParams(params)
    if (value === 'ALL' || value === '') next.delete(key)
    else next.set(key, value)
    if (resetPage) next.delete('page')
    setParams(next, { replace: true })
  }

  const setPage = (next: number) => {
    const paramsNext = new URLSearchParams(params)
    if (next <= 1) paramsNext.delete('page')
    else paramsNext.set('page', String(next))
    setParams(paramsNext, { replace: true })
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
                {isLoading ? 'Loading…' : `${total.toLocaleString()} ${total === 1 ? 'product' : 'products'}`}
                {category !== 'ALL' && ` · ${categoryLabel(category)}`}
              </span>
            </div>
            <span className="micro text-muted/60">
              prices in USD{isFetching && !isLoading ? ' · updating…' : ''}
            </span>
          </div>

          {isError ? (
            <EmptyState
              icon={Search}
              title="Could not load products."
              copy={error instanceof Error ? error.message : 'The catalog request failed.'}
              action={
                <Button variant="ghost" onClick={() => refetch()}>
                  Try again
                </Button>
              }
            />
          ) : isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/5]" />
              ))}
            </div>
          ) : products.length === 0 ? (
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
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index % 4} />
                ))}
              </div>
              <Pagination
                className="mt-10"
                page={page}
                totalPages={totalPages}
                total={total}
                limit={PAGE_SIZE}
                isLoading={isFetching}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </section>
    </>
  )
}
