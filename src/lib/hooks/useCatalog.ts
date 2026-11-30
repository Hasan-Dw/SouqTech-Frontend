import { useQueries, useQuery } from '@tanstack/react-query'
import { catalogService, getCatalogBrands, searchCatalog, type CatalogQuery } from '../services/catalog'

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products', 'featured'],
    queryFn: catalogService.getFeaturedProducts,
    staleTime: 60_000,
  })
}

export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: ['products', 'slug', slug],
    queryFn: () => catalogService.getProductBySlug(slug),
    enabled: Boolean(slug),
    staleTime: 60_000,
  })
}

export function useProductsByIds(ids: string[]) {
  return useQuery({
    queryKey: ['products', 'byIds', ids],
    queryFn: () => catalogService.getProductsByIds(ids),
    enabled: ids.length > 0,
    staleTime: 60_000,
  })
}

export function useSearchProducts(query: string) {
  return useQuery({
    queryKey: ['products', 'search', query],
    queryFn: () => catalogService.searchProducts(query),
    enabled: query.trim().length > 1,
    staleTime: 30_000,
  })
}

export function useProductSearch(query: CatalogQuery) {
  return useQuery({
    queryKey: ['products', 'search-page', query],
    queryFn: () => searchCatalog(query),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useCatalogBrands() {
  return useQuery({
    queryKey: ['catalog', 'brands'],
    queryFn: getCatalogBrands,
    staleTime: 5 * 60_000,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: catalogService.getCategories,
    staleTime: 5 * 60_000,
  })
}

export function useOffers(productId: string) {
  return useQuery({
    queryKey: ['offers', productId],
    queryFn: () => catalogService.getOffersForProduct(productId),
    enabled: Boolean(productId),
    staleTime: 60_000,
  })
}

export function usePriceHistory(productId: string, days: number) {
  return useQuery({
    queryKey: ['price-history', productId, days],
    queryFn: () => catalogService.getPriceHistory(productId, days),
    enabled: Boolean(productId),
    staleTime: 60_000,
  })
}

export function useDevices() {
  return useQuery({
    queryKey: ['devices'],
    queryFn: catalogService.getDevices,
    staleTime: 5 * 60_000,
  })
}

export function useDeviceModelsPage(query: {
  q?: string
  brand?: string
  page?: number
  limit?: number
}) {
  return useQuery({
    queryKey: ['device-models', 'page', query],
    queryFn: () => catalogService.getDeviceModelsPage(query),
    staleTime: 60_000,
    placeholderData: (previous) => previous,
  })
}

export function useDeviceBySlug(slug: string) {
  return useQuery({
    queryKey: ['devices', 'slug', slug],
    queryFn: () => catalogService.getDeviceBySlug(slug),
    staleTime: 60_000,
  })
}

export function useDeviceById(id: string | undefined) {
  return useQuery({
    queryKey: ['devices', 'id', id],
    queryFn: () => catalogService.getDeviceById(id as string),
    enabled: Boolean(id),
    staleTime: 60_000,
  })
}

export function useMerchants() {
  return useQuery({
    queryKey: ['merchants'],
    queryFn: () => catalogService.getMerchants(),
    staleTime: 5 * 60_000,
  })
}

export function useWorkshops() {
  return useQuery({
    queryKey: ['workshops'],
    queryFn: catalogService.getWorkshops,
    staleTime: 5 * 60_000,
  })
}

export function useMarketStats() {
  return useQuery({
    queryKey: ['market', 'stats'],
    queryFn: catalogService.getMarketStats,
    staleTime: 5 * 60_000,
  })
}

export function useMerchantBySlug(slug: string) {
  return useQuery({
    queryKey: ['merchants', 'slug', slug],
    queryFn: () => catalogService.getMerchantBySlug(slug),
    staleTime: 60_000,
  })
}

export function useMerchantDetails(merchantId: string | undefined) {
  return useQuery({
    queryKey: ['merchants', merchantId, 'details'],
    queryFn: () => catalogService.getMerchantDetails(merchantId!),
    enabled: Boolean(merchantId),
    staleTime: 60_000,
  })
}

export function useMerchantOffers(merchantId: string | undefined) {
  return useQuery({
    queryKey: ['merchants', merchantId, 'offers'],
    queryFn: () => catalogService.getOffersByMerchant(merchantId!),
    enabled: Boolean(merchantId),
    staleTime: 30_000,
  })
}

export function useWorkshopBySlug(slug: string) {
  return useQuery({
    queryKey: ['workshops', 'slug', slug],
    queryFn: () => catalogService.getWorkshopBySlug(slug),
    staleTime: 60_000,
  })
}

export function useWorkshopServices(workshopId?: string) {
  return useQuery({
    queryKey: ['workshop-services', workshopId ?? 'all'],
    queryFn: () => catalogService.getWorkshopServices(workshopId),
    staleTime: 60_000,
  })
}

export function useSpareParts() {
  return useQuery({
    queryKey: ['spare-parts'],
    queryFn: catalogService.getSpareParts,
    staleTime: 60_000,
  })
}

export function useAllProducts() {
  return useQuery({
    queryKey: ['products', 'all'],
    queryFn: () => catalogService.getProducts(),
    staleTime: 60_000,
  })
}

export function useOffersForProducts(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: ['offers', id],
      queryFn: () => catalogService.getOffersForProduct(id),
      staleTime: 60_000,
    })),
  })
}

export function usePartCompatibility(partIds: string[]) {
  return useQueries({
    queries: partIds.map((id) => ({
      queryKey: ['compatibility', 'part', id],
      queryFn: () => catalogService.getCompatibilityForPart(id),
      staleTime: 60_000,
    })),
  })
}
