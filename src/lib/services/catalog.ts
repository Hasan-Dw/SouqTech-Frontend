import { ApiError, request, type Paginated } from '../api/client'
import {
  docId,
  mapCategory,
  mapCompatibilityPart,
  mapDeviceModel,
  mapMerchant,
  mapOffer,
  mapProduct,
  mapWorkshop,
  type ApiCategory,
  type ApiCompatibility,
  type ApiDeviceModel,
  type ApiMerchant,
  type ApiOffer,
  type ApiProduct,
  type ApiService,
} from '../api/mappers'
import type {
  Category,
  CompatibilityPart,
  Device,
  DeviceModel,
  MarketStats,
  Merchant,
  OfferWithMerchant,
  Product,
  Workshop,
  WorkshopServiceItem,
} from '../../types'

export interface CatalogQuery {
  q?: string
  categoryId?: string
  categorySlug?: string
  brand?: string
  type?: 'device' | 'spare_part'
  sort?: 'relevance' | 'price_asc' | 'price_desc' | 'newest'
  availability?: 'available' | 'unavailable'
  page?: number
  limit?: number
}

async function listProducts(query: CatalogQuery = {}): Promise<Product[]> {
  const result = await searchCatalog(query)
  return result.data
}

export async function searchCatalog(
  query: CatalogQuery = {},
): Promise<Paginated<Product>> {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.categoryId) params.set('categoryId', query.categoryId)
  if (query.brand) params.set('brand', query.brand)
  if (query.type) params.set('type', query.type)
  if (query.sort) params.set('sort', query.sort)
  if (query.availability) params.set('availability', query.availability)
  params.set('page', String(query.page ?? 1))
  params.set('limit', String(query.limit ?? 20))
  const qs = params.toString()
  // /catalog has no `q`/`availability` params — /search covers the full catalog
  const path = query.q || query.availability ? `/search?${qs}` : `/catalog?${qs}`
  const result = await request<Paginated<ApiProduct>>(path)
  return { ...result, data: result.data.map(mapProduct) }
}

export async function getCatalogBrands(): Promise<string[]> {
  const result = await request<Paginated<ApiProduct>>('/catalog?limit=100')
  return Array.from(new Set(result.data.map((p) => p.brand).filter(Boolean))).sort()
}

export const catalogService = {
  getCategories: async (): Promise<Category[]> => {
    const raw = await request<ApiCategory[]>('/categories')
    return raw.map(mapCategory)
  },

  getCategoryBySlug: async (slug: string): Promise<Category | null> => {
    try {
      const raw = await request<ApiCategory>(`/categories/${slug}`)
      return mapCategory(raw)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  getProducts: (query?: CatalogQuery) => listProducts(query),

  getAllProducts: () => listProducts({ limit: 100 }),

  getFeaturedProducts: () => listProducts({ limit: 8, sort: 'relevance' }),

  getSpareParts: () => listProducts({ type: 'spare_part', limit: 100 }),

  searchProducts: (query: string) =>
    request<Paginated<ApiProduct>>(`/search?q=${encodeURIComponent(query)}&limit=20`).then(
      (result) => result.data.map(mapProduct),
    ),

  getProductBySlug: async (slug: string): Promise<Product | null> => {
    try {
      const raw = await request<ApiProduct>(`/catalog/${slug}`)
      return mapProduct(raw)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  getProductById: async (id: string): Promise<Product | null> => {
    try {
      const raw = await request<ApiProduct>(`/catalog/${id}`)
      return mapProduct(raw)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  getProductsByIds: async (ids: string[]): Promise<Product[]> => {
    const results = await Promise.all(ids.map((id) => catalogService.getProductById(id)))
    return results.filter((p): p is Product => Boolean(p))
  },

  getOffersForProduct: async (productIdOrSlug: string): Promise<OfferWithMerchant[]> => {
    if (!productIdOrSlug) return []
    const raw = await request<ApiOffer[]>(
      `/offers?product=${encodeURIComponent(productIdOrSlug)}`,
    )
    return raw.map((offer) => {
      const mapped = mapOffer(offer)
      return { offer: mapped, merchant: mapped.merchant ?? fallbackMerchant(mapped.merchantId) }
    })
  },

  getOffersByMerchant: async (merchantIdOrSlug: string): Promise<OfferWithMerchant[]> => {
    if (!merchantIdOrSlug) return []
    const raw = await request<ApiOffer[]>(
      `/offers?merchant=${encodeURIComponent(merchantIdOrSlug)}`,
    )
    return raw.map((offer) => {
      const mapped = mapOffer(offer)
      return { offer: mapped, merchant: mapped.merchant ?? fallbackMerchant(mapped.merchantId) }
    })
  },

  getDevices: async (): Promise<DeviceModel[]> => {
    const result = await request<Paginated<ApiDeviceModel>>('/catalog/device-models?limit=100')
    return result.data.map(mapDeviceModel)
  },

  getDeviceModelsPage: async (query: {
    q?: string
    brand?: string
    page?: number
    limit?: number
  } = {}): Promise<Paginated<DeviceModel>> => {
    const params = new URLSearchParams()
    if (query.q) params.set('q', query.q)
    if (query.brand) params.set('brand', query.brand)
    params.set('page', String(query.page ?? 1))
    params.set('limit', String(query.limit ?? 20))
    const result = await request<Paginated<ApiDeviceModel>>(
      `/catalog/device-models?${params.toString()}`,
    )
    return { ...result, data: result.data.map(mapDeviceModel) }
  },

  getDeviceBySlug: (slug: string) => catalogService.getDeviceById(slug),

  getDeviceById: async (id: string): Promise<Device | null> => {
    try {
      const raw = await request<ApiDeviceModel>(`/catalog/device-models/${id}`)
      const model = mapDeviceModel(raw)
      const parts = await catalogService.getCompatibleParts(model.id)
      return { ...model, compatibility: parts }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  getCompatibilityForPart: async (partId: string) => {
    const result = await request<Paginated<ApiCompatibility>>(
      `/compatibility?partId=${encodeURIComponent(partId)}&limit=100`,
    )
    return result.data
  },

  getCompatibleParts: async (deviceModelId: string): Promise<CompatibilityPart[]> => {
    try {
      const raw = await request<ApiCompatibility[]>(
        `/compatibility/device-models/${deviceModelId}/parts`,
      )
      return raw.map(mapCompatibilityPart).filter((p): p is CompatibilityPart => Boolean(p))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return []
      throw error
    }
  },

  getMerchants: async (type?: 'store' | 'workshop'): Promise<Merchant[]> => {
    const result = await request<Paginated<ApiMerchant>>(
      `/merchants?limit=100${type ? `&type=${type}` : ''}`,
    )
    return result.data.map(mapMerchant)
  },

  getMerchantBySlug: async (slug: string): Promise<Merchant | null> => {
    try {
      const raw = await request<ApiMerchant>(`/merchants/${slug}`)
      return mapMerchant(raw)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  getMerchantDetails: (merchantId: string) => catalogService.getMerchantBySlug(merchantId),

  getWorkshops: async (): Promise<Workshop[]> => {
    const result = await request<Paginated<ApiMerchant>>(
      '/merchants?type=workshop&limit=100',
    )
    return result.data.map(mapWorkshop)
  },

  getWorkshopBySlug: async (slug: string): Promise<Workshop | null> => {
    const merchant = await catalogService.getMerchantBySlug(slug)
    if (!merchant || merchant.type !== 'workshop') return null
    return {
      id: merchant.id,
      slug: merchant.slug,
      name: merchant.name,
      city: merchant.city,
      district: merchant.district,
      address: merchant.address,
      verified: merchant.verified,
      type: 'workshop',
      services: merchant.services ?? [],
      monogram: merchant.monogram,
      image: '/media/workshop-desk.jpg',
      phone: merchant.phone,
      description: merchant.description,
      activeOfferCount: merchant.activeOfferCount,
      createdAt: merchant.createdAt,
    }
  },

  getWorkshopServices: async (workshopId?: string): Promise<WorkshopServiceItem[]> => {
    if (!workshopId) return []
    const merchant = await catalogService.getMerchantBySlug(workshopId)
    return merchant?.services ?? []
  },

  getMarketStats: async (): Promise<MarketStats> => {
    const raw = await request<{
      totalProducts: number
      totalDevices: number
      totalSpareParts: number
      totalDeviceModels: number
      totalMerchants: number
      totalOffers: number
      totalCategories: number
    }>('/stats')
    return {
      products: raw.totalProducts,
      merchants: raw.totalMerchants,
      offers: raw.totalOffers,
      deviceModels: raw.totalDeviceModels,
      categories: raw.totalCategories,
    }
  },

  getPriceHistory: async (_productId?: string, _days?: number): Promise<import('../../types').PricePoint[]> => [],
}

function fallbackMerchant(id: string): import('../../types').Merchant {
  return {
    id,
    slug: id,
    name: 'Merchant',
    city: '',
    verified: true,
    since: 0,
    specialties: [],
    monogram: 'ST',
    type: 'store',
  }
}

export { docId, mapOffer, type ApiOffer, type ApiService }
