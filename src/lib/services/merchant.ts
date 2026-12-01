import { request, type Paginated } from '../api/client'
import {
  docId,
  mapMerchant,
  mapOffer,
  mapService,
  type ApiMerchant,
  type ApiOffer,
} from '../api/mappers'
import type {
  Merchant,
  MerchantApplication,
  MerchantStatus,
  Offer,
  WorkshopServiceItem,
} from '../../types'

export interface MerchantApplicationInput {
  name: string
  nameAr?: string
  description?: string
  city?: string
  district?: string
  address?: string
  phone?: string
  email?: string
  website?: string
  type?: 'store' | 'workshop'
  specialties?: string[]
}

function mapApplication(raw: Record<string, unknown>): MerchantApplication {
  return {
    id: docId(raw),
    businessName: String(raw.name ?? ''),
    contactName: '',
    email: String(raw.email ?? ''),
    phone: String(raw.phone ?? ''),
    city: String(raw.city ?? ''),
    district: raw.district as string | undefined,
    specialties: (raw.specialties as string[]) ?? [],
    type: raw.type === 'workshop' ? 'workshop' : 'store',
    note: String(raw.description ?? ''),
    status: (String(raw.status ?? 'pending').toUpperCase() as MerchantStatus) ?? 'PENDING',
    submittedAt: String(raw.createdAt ?? '').slice(0, 10),
    statusReason: raw.statusReason as string | undefined,
  }
}

export const merchantService = {
  apply: (input: MerchantApplicationInput) =>
    request<Record<string, unknown>>('/merchants/applications', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(input),
    }).then(mapApplication),

  myApplications: async (): Promise<MerchantApplication[]> => {
    const raw = await request<Record<string, unknown>[]>('/merchants/applications/me', {
      auth: true,
    })
    return raw.map(mapApplication)
  },

  myMerchants: async (): Promise<Merchant[]> => {
    const raw = await request<ApiMerchant[]>('/merchants/me', { auth: true })
    return raw.map(mapMerchant)
  },

  updateMerchant: (
    id: string,
    patch: Partial<{
      name: string
      nameAr: string
      description: string
      city: string
      district: string
      address: string
      phone: string
      email: string
      website: string
      specialties: string[]
      services: Omit<WorkshopServiceItem, 'id'>[]
    }>,
  ) =>
    request<ApiMerchant>(`/merchants/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(patch),
    }).then(mapMerchant),

  myOffers: async (): Promise<Offer[]> => {
    const result = await request<Paginated<ApiOffer>>('/offers/mine?limit=100', {
      auth: true,
    })
    return result.data.map(mapOffer)
  },

  createOffer: (input: {
    productId: string
    price: number
    condition: 'new' | 'used' | 'refurbished'
    availability?: 'available' | 'unavailable'
    quantity?: number
    description?: string
    contactPhone?: string
    url?: string
  }) =>
    request<ApiOffer>('/offers', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(input),
    }).then(mapOffer),

  updateOffer: (
    id: string,
    patch: Partial<{
      price: number
      condition: 'new' | 'used' | 'refurbished'
      availability: 'available' | 'unavailable'
      status: 'active' | 'inactive'
      quantity: number
      description: string
      contactPhone: string
      url: string
    }>,
  ) =>
    request<ApiOffer>(`/offers/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(patch),
    }).then(mapOffer),
}

export { mapService }
export type { Paginated }
