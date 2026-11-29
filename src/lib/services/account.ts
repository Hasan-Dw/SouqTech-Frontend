import { request } from '../api/client'
import { mapProduct, type ApiProduct } from '../api/mappers'
import type { ApiUser } from '../../types'
import type { Product, SavedComparison, User } from '../../types'
import { mapUser } from '../api/mappers'

export const accountService = {
  getProfile: () => request<ApiUser>('/users/me', { auth: true }).then(mapUser),

  updateProfile: (patch: {
    fullName?: string
    phone?: string
    city?: string
    address?: string
  }) =>
    request<ApiUser>('/users/me', {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(patch),
    }).then(mapUser),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message?: string }>('/users/me/password', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  getFavorites: async (): Promise<Product[]> => {
    const raw = await request<ApiProduct[]>('/users/me/favorites', { auth: true })
    return raw.map(mapProduct)
  },

  addFavorite: (productId: string) =>
    request<unknown>(`/users/me/favorites/${productId}`, { method: 'POST', auth: true }),

  removeFavorite: (productId: string) =>
    request<unknown>(`/users/me/favorites/${productId}`, { method: 'DELETE', auth: true }),

  getComparisons: async (): Promise<SavedComparison[]> => {
    const raw = await request<
      { id?: string; name?: string; createdAt?: string; products?: ApiProduct[] }[]
    >('/users/me/comparisons', { auth: true })
    return raw.map((entry) => ({
      id: String(entry.id ?? ''),
      name: entry.name,
      createdAt: entry.createdAt,
      products: (entry.products ?? []).map(mapProduct),
    }))
  },

  saveComparison: async (productIds: string[], name?: string): Promise<SavedComparison> => {
    const raw = await request<{
      id?: string
      name?: string
      createdAt?: string
      products?: ApiProduct[]
    }>('/users/me/comparisons', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ productIds, name }),
    })
    return {
      id: String(raw.id ?? ''),
      name: raw.name,
      createdAt: raw.createdAt,
      products: (raw.products ?? []).map(mapProduct),
    }
  },

  deleteComparison: (id: string) =>
    request<unknown>(`/users/me/comparisons/${id}`, { method: 'DELETE', auth: true }),
}

export type { User }
