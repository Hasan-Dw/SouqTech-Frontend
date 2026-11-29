import { useDeferredValue, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CornerDownLeft, Search, Sparkles, X } from 'lucide-react'
import { useCategories, useSearchProducts } from '../../lib/hooks/useCatalog'
import { categoryLabel, formatPrice } from '../../lib/utils'
import { useUiStore } from '../../store/useUiStore'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../ui/dialog'
import { Input } from '../ui/input'

const trending = ['RTX 5090', 'Zephyrus', 'OLED', 'Keychron', 'DDR5']

export function SearchOverlay() {
  const open = useUiStore((state) => state.searchOpen)
  const setOpen = useUiStore((state) => state.setSearchOpen)
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const { data: results = [], isFetching } = useSearchProducts(deferredQuery)
  const { data: categories = [] } = useCategories()

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(!open)
        return
      }

      if (event.key === '/' && !typing && !open) {
        event.preventDefault()
        setOpen(true)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  const hasQuery = deferredQuery.trim().length > 1

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent showClose={false} className="top-[9vh]">
        <DialogTitle className="sr-only">Search the SouqTech market</DialogTitle>
        <DialogDescription className="sr-only">
          Search products, brands and categories across verified merchant offers.
        </DialogDescription>

        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Search size={17} className="shrink-0 text-signal" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products, brands, specs…"
            className="h-10 flex-1 border-0 bg-transparent px-0 text-[13px] focus:bg-transparent"
            autoFocus
            aria-label="Search products"
          />
          {isFetching && (
            <span className="h-3 w-3 animate-spin rounded-full border border-white/20 border-t-signal" />
          )}
          <kbd className="hidden border border-white/12 px-1.5 py-1 font-mono text-[8px] tracking-[0.12em] text-muted sm:block">
            ESC
          </kbd>
          <DialogClose asChild>
            <button
              type="button"
              aria-label="Close search"
              className="flex h-8 w-8 items-center justify-center border border-white/10 text-muted transition-colors hover:border-white/25 hover:text-frost"
            >
              <X size={14} />
            </button>
          </DialogClose>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-3">
          {!hasQuery && (
            <div className="p-2">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles size={12} className="text-ember" />
                <span className="eyebrow text-muted">Trending in the souq</span>
              </div>
              <div className="mb-8 flex flex-wrap gap-2">
                {trending.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="border border-white/12 bg-white/[0.03] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-chrome/70 transition-colors hover:border-signal/40 hover:bg-signal/5 hover:text-signal"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <div className="mb-3 flex items-center justify-between">
                <span className="eyebrow text-muted">Browse the index</span>
                <span className="micro text-muted/60">08 categories</span>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {categories.slice(0, 8).map((category) => (
                  <Link
                    key={category.slug}
                    to={`/products?category=${category.slug}`}
                    onClick={() => setOpen(false)}
                    className="group flex items-center justify-between border border-transparent px-3 py-3 transition-colors hover:border-white/10 hover:bg-white/[0.04]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="mono text-[9px] text-signal/70">{category.code}</span>
                      <span className="font-display text-[15px] text-chrome/85 transition-colors group-hover:text-frost">
                        {category.name}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="mono text-[9px] text-muted">{category.count}</span>
                      <ArrowUpRight size={12} className="text-muted transition-colors group-hover:text-signal" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {hasQuery && (
            <div>
              <div className="mb-2 flex items-center justify-between px-2 py-2">
                <span className="eyebrow text-muted">
                  {results.length} {results.length === 1 ? 'result' : 'results'}
                </span>
                <span className="micro text-muted/60">Query / {deferredQuery}</span>
              </div>
              {isFetching && results.length === 0 && (
                <div className="space-y-2 p-2">
                  {[0, 1, 2].map((row) => (
                    <div key={row} className="h-16 animate-pulse border border-white/8 bg-white/[0.03]" />
                  ))}
                </div>
              )}
              {!isFetching && results.length === 0 && (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <Search size={22} className="mb-4 text-muted/40" />
                  <p className="font-display text-xl text-frost">No signal found.</p>
                  <p className="mt-2 max-w-sm text-[13px] text-muted">
                    Try a brand, a model number, or a spec such as “32GB” or “OLED”.
                  </p>
                </div>
              )}
              <ul className="space-y-1">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      to={`/products/${product.slug}`}
                      onClick={() => setOpen(false)}
                      className="group flex items-center gap-4 border border-transparent p-2.5 transition-colors hover:border-white/10 hover:bg-white/[0.04]"
                    >
                      <img
                        src={product.image}
                        alt=""
                        className="h-14 w-16 shrink-0 border border-white/10 object-cover"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="mono text-[9px] uppercase tracking-[0.14em] text-signal/80">
                            {product.brand}
                          </span>
                          <span className="h-1 w-1 rounded-full bg-white/20" />
                          <span className="mono text-[9px] uppercase tracking-[0.1em] text-muted">
                            {categoryLabel(product.category)}
                          </span>
                        </div>
                        <p className="truncate font-display text-[15px] font-medium text-frost">
                          {product.name}
                        </p>
                        <p className="mono text-[9px] text-muted">
                          {product.merchantCount} offers · {product.catalogCode}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="mono text-[13px] text-frost">{formatPrice(product.priceFrom)}</div>
                        <div className="micro text-muted">from</div>
                      </div>
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-muted transition-colors group-hover:text-signal"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-3">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
              <CornerDownLeft size={11} /> Open
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
              Esc Close
            </span>
          </div>
          <span className="micro text-muted/60">LIVE INDEX</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
