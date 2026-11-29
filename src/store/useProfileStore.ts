import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface CustomerProfile {
  fullName: string
  email: string
  phone: string
  city: string
  address: string
  newsletter: boolean
  priceAlerts: boolean
  weeklyDigest: boolean
}

interface ProfileState {
  profile: CustomerProfile
  updateProfile: (patch: Partial<CustomerProfile>) => void
}

const defaults: CustomerProfile = {
  fullName: '',
  email: '',
  phone: '',
  city: 'Damascus',
  address: '',
  newsletter: true,
  priceAlerts: true,
  weeklyDigest: false,
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: defaults,
      updateProfile: (patch) =>
        set((state) => ({ profile: { ...state.profile, ...patch } })),
    }),
    {
      name: 'souqtech-profile',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ profile: state.profile }),
    },
  ),
)
