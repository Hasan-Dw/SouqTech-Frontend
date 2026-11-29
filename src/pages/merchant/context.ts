import {
  BarChart3,
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  Store,
  Tags,
  Wrench,
} from 'lucide-react'
import { useQueries } from '@tanstack/react-query'
import { useMyMerchants, useMyOffers } from '../../lib/hooks/useApi'
import { catalogService } from '../../lib/services/catalog'
import type { Merchant, Product } from '../../types'

export const merchantNav = [
  { to: '/merchant/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/merchant/products', label: 'Products', icon: Package },
  { to: '/merchant/products/new', label: 'New offer', icon: PlusCircle },
  { to: '/merchant/offers', label: 'Offers', icon: Tags },
  { to: '/merchant/workshop-services', label: 'Services', icon: Wrench },
  { to: '/merchant/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/merchant/profile', label: 'Profile', icon: Store },
  { to: '/merchant/settings', label: 'Settings', icon: Settings },
]

export function useMerchantContext() {
  const { data: merchants = [], isLoading: merchantsLoading } = useMyMerchants()
  const { data: offers = [], isLoading: offersLoading } = useMyOffers()
  const merchant: Merchant | undefined = merchants[0]

  const productIds = Array.from(new Set(offers.map((offer) => offer.productId)))
  const productQueries = useQueries({
    queries: productIds.map((id) => ({
      queryKey: ['products', 'id', id],
      queryFn: () => catalogService.getProductById(id),
      staleTime: 60_000,
    })),
  })
  const products: Product[] = productQueries
    .map((query) => query.data)
    .filter((product): product is Product => Boolean(product))

  const pending = !merchant || merchant.status !== 'APPROVED'

  return {
    merchant,
    merchantId: merchant?.id ?? '',
    offers,
    products,
    pending,
    isLoading: merchantsLoading || offersLoading,
  }
}
