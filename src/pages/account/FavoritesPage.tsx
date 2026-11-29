import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { ProductCard } from '../../components/common/ProductCard'
import { EmptyState } from '../../components/common/EmptyState'
import { Skeleton } from '../../components/common/Primitives'
import { Button } from '../../components/ui/button'
import { customerNav } from './AccountPage'
import { useFavorites } from '../../lib/hooks/useApi'
import { useMarketStore } from '../../store/useMarketStore'
import { useEffect } from 'react'

export function FavoritesPage() {
  const { data: products = [], isLoading } = useFavorites()
  const syncFavorites = useMarketStore((state) => state.syncFavorites)

  useEffect(() => {
    syncFavorites(products.map((product) => product.id))
  }, [products, syncFavorites])

  return (
    <DashboardShell
      nav={customerNav}
      eyebrow="Customer account"
      title="Favourites"
      subtitle={`${products.length} saved ${products.length === 1 ? 'product' : 'products'}`}
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">AC / 04</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Saved hardware</span>
        </div>
        <h1 className="display-md text-frost">
          Your <em className="serif-accent signal-text">shortlist.</em>
        </h1>
        <p className="mt-2 max-w-[52ch] text-[14px] text-chrome/55">
          Heart any product to keep it here. Favourites sync to your account.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/5]" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet."
          copy="Browse the marketplace and tap the heart on anything worth tracking — laptops, GPUs, spare parts."
          action={
            <Button asChild>
              <Link to="/products">Browse products</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index % 4} />
          ))}
        </div>
      )}
    </DashboardShell>
  )
}
