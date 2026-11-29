import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface MerchantState {
  settings: Record<string, boolean>
  setSetting: (key: string, value: boolean) => void
}

export const useMerchantStore = create<MerchantState>()(
  persist(
    (set) => ({
      settings: {
        instantQuotes: true,
        weekendOrders: false,
        priceAlerts: true,
        publicProfile: true,
      },
      setSetting: (key, value) =>
        set((state) => ({ settings: { ...state.settings, [key]: value } })),
    }),
    {
      name: 'souqtech-merchant',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ settings: state.settings }),
    },
  ),
)
