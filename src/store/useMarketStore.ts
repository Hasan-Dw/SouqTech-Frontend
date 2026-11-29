import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { accountService } from '../lib/services/account'
import { useAuthStore } from './useAuthStore'

interface MarketState {
  favorites: string[]
  favoritesLoaded: boolean
  compare: string[]
  syncFavorites: (ids: string[]) => void
  toggleFavorite: (productId: string) => Promise<void>
  toggleCompare: (productId: string) => void
  clearCompare: () => void
}

export const useMarketStore = create<MarketState>()(
  persist(
    (set, get) => ({
      favorites: [],
      favoritesLoaded: false,
      compare: [],
      syncFavorites: (ids) => set({ favorites: ids, favoritesLoaded: true }),
      toggleFavorite: async (productId) => {
        const { favorites } = get()
        const has = favorites.includes(productId)
        const next = has
          ? favorites.filter((id) => id !== productId)
          : [...favorites, productId]
        set({ favorites: next })
        try {
          if (has) await accountService.removeFavorite(productId)
          else await accountService.addFavorite(productId)
        } catch (error) {
          set({ favorites })
          throw error
        }
      },
      toggleCompare: (productId) =>
        set((state) => {
          if (state.compare.includes(productId)) {
            return { compare: state.compare.filter((id) => id !== productId) }
          }
          return { compare: [...state.compare.slice(-3), productId] }
        }),
      clearCompare: () => set({ compare: [] }),
    }),
    {
      name: 'souqtech-market',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ compare: state.compare }),
    },
  ),
)

export function useFavoritesSync() {
  const token = useAuthStore((s) => s.token)
  const syncFavorites = useMarketStore((s) => s.syncFavorites)
  return { token, syncFavorites }
}
