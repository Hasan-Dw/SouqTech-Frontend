import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { authService } from '../lib/services/auth'
import { accountService } from '../lib/services/account'
import { ApiError } from '../lib/api/client'
import type { ApiUser, User, UserRole } from '../types'


interface AuthState {
  user: User | null
  token: string | null
  hydrated: boolean
  setToken: (token: string | null) => void
  login: (email: string, password: string) => Promise<User>
  register: (input: {
    fullName: string
    email: string
    password: string
    phone?: string
  }) => Promise<User>
  logout: () => void
  refresh: () => Promise<void>
  updateProfile: (patch: Partial<User>) => Promise<User>
}

const ROLE_DASHBOARD: Record<UserRole, string> = {
  customer: '/account',
  merchant: '/merchant/dashboard',
  workshop: '/workshops',
  admin: '/admin/dashboard',
}

export const roleHome = (role: UserRole) => ROLE_DASHBOARD[role]

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      hydrated: false,
      setToken: (token) => set({ token }),
      login: async (email, password) => {
        const { accessToken, user: apiUser } = await authService.login(email, password)
        const user = toUser(apiUser)
        set({ token: accessToken, user })
        return user
      },
      register: async (input) => {
        const apiUser = await authService.register(input)
        const user = toUser(apiUser)
        const { accessToken } = await authService.login(input.email, input.password)
        set({ token: accessToken, user })
        return user
      },
      logout: () => set({ user: null, token: null }),
      refresh: async () => {
        if (!get().token) return
        try {
          const user = await authService.me()
          set({ user })
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            set({ user: null, token: null })
          }
        }
      },
      updateProfile: async (patch) => {
        const user = await accountService.updateProfile({
          fullName: patch.name,
          phone: patch.phone,
          city: patch.city,
          address: patch.address,
        })
        set({ user })
        return user
      },
    }),
    {
      name: 'souqtech-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true
      },
    },
  ),
)

function toUser(raw: ApiUser): User {
  const role: UserRole =
    raw.role === 'admin' ? 'admin' : raw.role === 'merchant' ? 'merchant' : 'customer'
  return {
    id: raw.id,
    name: raw.fullName ?? raw.email.split('@')[0],
    email: raw.email,
    role,
    status: raw.status,
    city: raw.city,
    phone: raw.phone,
    address: raw.address,
    createdAt: raw.createdAt ?? '',
    verified: raw.status === 'active',
  }
}
