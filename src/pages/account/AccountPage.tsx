import { Link } from 'react-router-dom'
import {
  ArrowRight,
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  Settings,
  User,
} from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { ProductCard } from '../../components/common/ProductCard'
import { EmptyState } from '../../components/common/EmptyState'
import { Skeleton } from '../../components/common/Primitives'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { useFavorites } from '../../lib/hooks/useApi'
import { useAuthStore } from '../../store/useAuthStore'
import { useMarketStore } from '../../store/useMarketStore'

export const customerNav = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/account/profile', label: 'Profile', icon: User },
  { to: '/account/favorites', label: 'Favourites', icon: Heart },
  { to: '/account/comparisons', label: 'Comparisons', icon: GitCompareArrows },
  { to: '/account/settings', label: 'Settings', icon: Settings },
]

export function AccountPage() {
  const user = useAuthStore((state) => state.user)
  const favorites = useMarketStore((state) => state.favorites)
  const compare = useMarketStore((state) => state.compare)
  const { data: favProducts = [], isLoading } = useFavorites()

  const displayName = user?.name ?? 'there'
  const firstName = displayName.split(' ')[0]

  return (
    <DashboardShell
      nav={customerNav}
      eyebrow="Customer account"
      title="Overview"
      subtitle={user ? user.email : 'Guest session'}
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">AC / 01</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Welcome back</span>
        </div>
        <h1 className="display-md text-frost">
          Hey, <em className="serif-accent signal-text">{firstName}.</em>
        </h1>
        <p className="mt-2 max-w-[52ch] text-[14px] text-chrome/55">
          Your saved hardware, comparisons and alerts live here. Everything syncs to your account.
        </p>
      </div>

      <div className="mb-10 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Favourites', value: favorites.length, to: '/account/favorites', icon: Heart },
          { label: 'In comparison', value: compare.length, to: '/account/comparisons', icon: GitCompareArrows },
          { label: 'Account type', value: user?.role ?? 'guest', to: '/account/profile', icon: User },
        ].map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="group border border-white/10 bg-[#0a1120]/70 p-5 transition-colors hover:border-signal/35"
          >
            <div className="flex items-center justify-between">
              <stat.icon size={16} className="text-signal" />
              <ArrowRight size={14} className="text-muted transition-colors group-hover:text-signal" />
            </div>
            <div className="mt-4 font-display text-3xl text-frost">
              {typeof stat.value === 'number' ? stat.value : <span className="text-xl capitalize">{stat.value}</span>}
            </div>
            <div className="micro mt-1 text-muted/70">{stat.label}</div>
          </Link>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="mono text-[11px] text-signal">AC / 02</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Recent favourites</span>
        </div>
        {favorites.length > 0 && (
          <Button asChild variant="ghost" size="sm">
            <Link to="/account/favorites">
              View all <ArrowRight size={13} />
            </Link>
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/5]" />
          ))}
        </div>
      ) : favProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourites yet."
          copy="Tap the heart on any product card and it lands here — prices included."
          action={
            <Button asChild>
              <Link to="/products">Browse the marketplace</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {favProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}

      {!user && (
        <div className="mt-10 border border-electric/25 bg-electric/[0.05] p-5">
          <Badge tone="electric">Guest mode</Badge>
          <p className="mt-3 text-[13px] leading-relaxed text-chrome/60">
            You're browsing as a guest — favourites and comparisons still work.{' '}
            <Link to="/register" className="text-signal hover:underline">
              Create an account
            </Link>{' '}
            to sync across devices.
          </p>
        </div>
      )}
    </DashboardShell>
  )
}
