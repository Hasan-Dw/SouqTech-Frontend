import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accountService } from '../services/account'
import { merchantService } from '../services/merchant'
import { adminService, reportsService } from '../services/admin'
import { useAuthStore } from '../../store/useAuthStore'
import type { ApiRole } from '../../types'

const authed = (s: { token: string | null }) => Boolean(s.token)

// ---- account ----

export function useFavorites() {
  const token = useAuthStore((s) => s.token)
  return useQuery({
    queryKey: ['account', 'favorites'],
    queryFn: accountService.getFavorites,
    enabled: Boolean(token),
    staleTime: 30_000,
  })
}

export function useComparisons() {
  const token = useAuthStore((s) => s.token)
  return useQuery({
    queryKey: ['account', 'comparisons'],
    queryFn: accountService.getComparisons,
    enabled: Boolean(token),
    staleTime: 30_000,
  })
}

export function useSaveComparison() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { productIds: string[]; name?: string }) =>
      accountService.saveComparison(input.productIds, input.name),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['account', 'comparisons'] }),
  })
}

export function useDeleteComparison() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => accountService.deleteComparison(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['account', 'comparisons'] }),
  })
}

// ---- merchant ----

export function useMyApplications() {
  const token = useAuthStore((s) => s.token)
  return useQuery({
    queryKey: ['merchant', 'applications'],
    queryFn: merchantService.myApplications,
    enabled: Boolean(token),
    staleTime: 30_000,
  })
}

export function useMyMerchants() {
  const token = useAuthStore((s) => s.token)
  return useQuery({
    queryKey: ['merchant', 'mine'],
    queryFn: merchantService.myMerchants,
    enabled: Boolean(token),
    staleTime: 30_000,
  })
}

export function useMyOffers() {
  const token = useAuthStore((s) => s.token)
  return useQuery({
    queryKey: ['merchant', 'offers'],
    queryFn: merchantService.myOffers,
    enabled: Boolean(token),
    staleTime: 30_000,
  })
}

export function useMerchantMutations() {
  const qc = useQueryClient()
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['merchant'] })
    qc.invalidateQueries({ queryKey: ['offers'] })
    qc.invalidateQueries({ queryKey: ['products'] })
  }
  return {
    apply: useMutation({ mutationFn: merchantService.apply }),
    updateMerchant: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof merchantService.updateMerchant>[1] }) =>
        merchantService.updateMerchant(id, patch),
      onSuccess: invalidate,
    }),
    createOffer: useMutation({
      mutationFn: merchantService.createOffer,
      onSuccess: invalidate,
    }),
    updateOffer: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof merchantService.updateOffer>[1] }) =>
        merchantService.updateOffer(id, patch),
      onSuccess: invalidate,
    }),
  }
}

// ---- admin ----

export function useAdminStats() {
  return useQuery({ queryKey: ['admin', 'stats'], queryFn: adminService.getStats, staleTime: 30_000 })
}

export function useAdminMerchants(params: Parameters<typeof adminService.getMerchants>[0]) {
  return useQuery({
    queryKey: ['admin', 'merchants', params],
    queryFn: () => adminService.getMerchants(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminUsers(params: Parameters<typeof adminService.getUsers>[0]) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminService.getUsers(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminProducts(params: Parameters<typeof adminService.getProducts>[0]) {
  return useQuery({
    queryKey: ['admin', 'products', params],
    queryFn: () => adminService.getProducts(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminDeviceModels(params: Parameters<typeof adminService.getDeviceModels>[0]) {
  return useQuery({
    queryKey: ['admin', 'device-models', params],
    queryFn: () => adminService.getDeviceModels(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminOffers(params: Parameters<typeof adminService.getOffers>[0]) {
  return useQuery({
    queryKey: ['admin', 'offers', params],
    queryFn: () => adminService.getOffers(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminReports(params: Parameters<typeof adminService.getReports>[0]) {
  return useQuery({
    queryKey: ['admin', 'reports', params],
    queryFn: () => adminService.getReports(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminAuditLogs(params: Parameters<typeof adminService.getAuditLogs>[0]) {
  return useQuery({
    queryKey: ['admin', 'audit-logs', params],
    queryFn: () => adminService.getAuditLogs(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminCompatibilities(params: Parameters<typeof adminService.getCompatibilities>[0]) {
  return useQuery({
    queryKey: ['admin', 'compatibilities', params],
    queryFn: () => adminService.getCompatibilities(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  })
}

export function useAdminMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin'] })
  return {
    setMerchantStatus: useMutation({
      mutationFn: ({ id, status, reason }: { id: string; status: MerchantStatusLike; reason?: string }) =>
        adminService.setMerchantStatus(id, status, reason),
      onSuccess: invalidate,
    }),
    updateUser: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: { role?: ApiRole; status?: string; fullName?: string } }) =>
        adminService.updateUser(id, patch),
      onSuccess: invalidate,
    }),
    updateProduct: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: { isActive?: boolean } }) =>
        adminService.updateProduct(id, patch),
      onSuccess: invalidate,
    }),
    updateCategory: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof adminService.updateCategory>[1] }) =>
        adminService.updateCategory(id, patch),
      onSuccess: () => {
        invalidate()
        qc.invalidateQueries({ queryKey: ['categories'] })
      },
    }),
    createCategory: useMutation({
      mutationFn: adminService.createCategory,
      onSuccess: () => {
        invalidate()
        qc.invalidateQueries({ queryKey: ['categories'] })
      },
    }),
    updateOffer: useMutation({
      mutationFn: ({ id, status }: { id: string; status: 'active' | 'inactive' }) =>
        adminService.updateOffer(id, status),
      onSuccess: invalidate,
    }),
    updateReport: useMutation({
      mutationFn: ({ id, status }: { id: string; status: Parameters<typeof adminService.updateReport>[1] }) =>
        adminService.updateReport(id, status),
      onSuccess: invalidate,
    }),
    reviewCompatibility: useMutation({
      mutationFn: ({ id, status, notes }: { id: string; status: string; notes?: string }) =>
        adminService.reviewCompatibility(id, status, notes),
      onSuccess: invalidate,
    }),
  }
}

type MerchantStatusLike = Parameters<typeof adminService.setMerchantStatus>[1]

export function useSubmitReport() {
  return useMutation({ mutationFn: reportsService.submit })
}

export { authed }
