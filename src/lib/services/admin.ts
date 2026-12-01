import { request, type Paginated } from '../api/client'
import {
  docId,
  mapCategory,
  mapMerchant,
  mapProduct,
  type ApiCategory,
  type ApiMerchant,
  type ApiProduct,
} from '../api/mappers'
import type {
  AdminOffer,
  AdminStats,
  AdminUser,
  ApiRole,
  AuditLog,
  MerchantStatus,
  OfferCondition,
  Report,
  ReportStatus,
} from '../../types'

const auth = { auth: true as const }

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const adminService = {
  getStats: async (): Promise<AdminStats> => {
    const raw = await request<{
      users?: { byRole?: Record<string, number>; byStatus?: Record<string, number> }
      merchants?: { byStatus?: Record<string, number> }
      products?: { active?: number; inactive?: number; byType?: Record<string, number> }
      offers?: { byStatus?: Record<string, number> }
      compatibilities?: { byStatus?: Record<string, number> }
      reports?: { byStatus?: Record<string, number> }
      deviceModels?: { total?: number }
      categories?: { total?: number }
    }>('/admin/stats', auth)
    const sum = (o?: Record<string, number>) =>
      Object.values(o ?? {}).reduce((a, b) => a + b, 0)
    const merchantStatuses = raw.merchants?.byStatus ?? {}
    const reportStatuses = raw.reports?.byStatus ?? {}
    const activeProducts = raw.products?.active ?? 0
    return {
      users: sum(raw.users?.byRole),
      merchants: merchantStatuses['approved'] ?? 0,
      totalMerchants: sum(merchantStatuses),
      products: activeProducts,
      totalProducts: activeProducts + (raw.products?.inactive ?? 0),
      offers: sum(raw.offers?.byStatus),
      compatibilities: sum(raw.compatibilities?.byStatus),
      openReports:
        reportStatuses['open'] ?? reportStatuses['pending'] ?? sum(reportStatuses),
    }
  },

  getMerchants: (params: { status?: MerchantStatus; page?: number; limit?: number }) =>
    request<Paginated<ApiMerchant>>(`/admin/merchants${qs({
      status: params.status?.toLowerCase(),
      page: params.page,
      limit: params.limit,
    })}`, auth).then((r) => ({ ...r, data: r.data.map(mapMerchant) })),

  setMerchantStatus: (id: string, status: MerchantStatus, reason?: string) =>
    request<ApiMerchant>(`/admin/merchants/${id}/status`, {
      ...auth,
      method: 'PATCH',
      body: JSON.stringify({ status: status.toLowerCase(), reason }),
    }).then(mapMerchant),

  getUsers: (params: { q?: string; role?: string; status?: string; page?: number; limit?: number }) =>
    request<Paginated<Record<string, unknown>>>(`/admin/users${qs(params)}`, auth).then((r) => ({
      ...r,
      data: r.data.map(mapAdminUser),
    })),

  updateUser: (id: string, patch: { role?: ApiRole; status?: string; fullName?: string }) =>
    request<Record<string, unknown>>(`/admin/users/${id}`, {
      ...auth,
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).then(mapAdminUser),

  getProducts: (params: { q?: string; type?: string; isActive?: string; page?: number; limit?: number }) =>
    request<Paginated<ApiProduct>>(`/admin/products${qs(params)}`, auth).then((r) => ({
      ...r,
      data: r.data.map(mapProduct),
    })),

  updateProduct: (id: string, patch: { isActive?: boolean }) =>
    request<ApiProduct>(`/admin/products/${id}`, {
      ...auth,
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).then(mapProduct),

  getCategories: () =>
    request<ApiCategory[]>('/admin/categories', auth).then((r) => r.map(mapCategory)),

  createCategory: (input: {
    name: string
    nameAr?: string
    slug: string
    parentId?: string
    productTypes?: string[]
  }) =>
    request<ApiCategory>('/admin/categories', {
      ...auth,
      method: 'POST',
      body: JSON.stringify(input),
    }).then(mapCategory),

  updateCategory: (
    id: string,
    patch: Partial<{ name: string; nameAr: string; slug: string; productTypes: string[] }>,
  ) =>
    request<ApiCategory>(`/admin/categories/${id}`, {
      ...auth,
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).then(mapCategory),

  getDeviceModels: (params: { q?: string; page?: number; limit?: number }) =>
    request<Paginated<Record<string, unknown>>>(`/admin/device-models${qs(params)}`, auth).then((r) => ({
      ...r,
      data: r.data.map(mapAdminDeviceModel),
    })),

  getOffers: (params: { status?: string; merchantId?: string; page?: number; limit?: number }) =>
    request<Paginated<Record<string, unknown>>>(`/admin/offers${qs(params)}`, auth).then((r) => ({
      ...r,
      data: r.data.map(mapAdminOffer),
    })),

  updateOffer: (id: string, status: 'active' | 'inactive') =>
    request<{ id: string; status: string }>(`/admin/offers/${id}`, {
      ...auth,
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getReports: (params: { status?: ReportStatus; page?: number; limit?: number }) =>
    request<Paginated<Record<string, unknown>>>(`/admin/reports${qs(params)}`, auth).then((r) => ({
      ...r,
      data: r.data.map(mapReport),
    })),

  updateReport: (id: string, status: ReportStatus) =>
    request<{ id: string; status: string }>(`/admin/reports/${id}`, {
      ...auth,
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getAuditLogs: (params: { entityType?: string; actorId?: string; page?: number; limit?: number }) =>
    request<Paginated<AuditLog>>(`/admin/audit-logs${qs(params)}`, auth),

  getCompatibilities: (params: { status?: string; page?: number; limit?: number }) =>
    request<Paginated<Record<string, unknown>>>(`/admin/compatibilities${qs(params)}`, auth).then(
      (r) => ({ ...r, data: r.data.map(mapCompatibilityRecord) }),
    ),

  createCompatibility: (input: {
    partId: string
    deviceModelId: string
    status: string
    source?: string
    notes?: string
  }) =>
    request<unknown>('/admin/compatibilities', {
      ...auth,
      method: 'POST',
      body: JSON.stringify(input),
    }),

  reviewCompatibility: (id: string, status: string, notes?: string) =>
    request<unknown>(`/admin/compatibilities/${id}/review`, {
      ...auth,
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    }),
}

export const reportsService = {
  submit: (input: { type: string; entityType: string; entityId: string; subject?: string; detail: string }) =>
    request<unknown>('/reports', { method: 'POST', body: JSON.stringify(input) }),
}

export interface AdminDeviceModel {
  id: string
  brand: string
  model: string
  modelNumber?: string
  year?: number
  catalogCode?: string
  image?: string
  slug?: string
}

function mapAdminDeviceModel(raw: Record<string, unknown>): AdminDeviceModel {
  return {
    id: docId(raw) || String(raw.id ?? ''),
    brand: String(raw.brand ?? ''),
    model: String(raw.model ?? ''),
    modelNumber: raw.modelNumber as string | undefined,
    year: raw.year as number | undefined,
    catalogCode: raw.catalogCode as string | undefined,
    image:
      (raw.images as string[] | undefined)?.[0] ??
      (raw.image as string | undefined),
    slug: raw.slug as string | undefined,
  }
}

function mapAdminUser(raw: Record<string, unknown>): AdminUser {
  return {
    id: docId(raw) || String(raw.id ?? ''),
    email: String(raw.email ?? ''),
    fullName: (raw.fullName as string) ?? undefined,
    phone: (raw.phone as string) ?? undefined,
    role: String(raw.role ?? 'customer') as ApiRole,
    status: String(raw.status ?? 'active') as AdminUser['status'],
    city: (raw.city as string) ?? undefined,
    createdAt: String(raw.createdAt ?? ''),
  }
}

function mapAdminOffer(raw: Record<string, unknown>): AdminOffer {
  const product = raw.product as { name?: string; slug?: string } | undefined
  const merchant = raw.merchant as { name?: string } | undefined
  return {
    id: docId(raw) || String(raw.id ?? ''),
    productId: docId(product) || String(raw.product ?? ''),
    productName: product?.name ?? String(raw.productName ?? 'Product'),
    merchantId: docId(merchant) || String(raw.merchant ?? ''),
    merchantName: merchant?.name ?? String(raw.merchantName ?? 'Merchant'),
    price: Number(raw.price ?? 0),
    currency: String(raw.currency ?? 'USD'),
    condition: String(raw.condition ?? 'new') as OfferCondition,
    availability: String(raw.availability ?? 'available') as AdminOffer['availability'],
    status: String(raw.status ?? 'active') as AdminOffer['status'],
    quantity: raw.quantity as number | undefined,
    description: raw.description as string | undefined,
    createdAt: String(raw.createdAt ?? ''),
    updatedAt: raw.updatedAt as string | undefined,
  }
}

function mapReport(raw: Record<string, unknown>): Report {
  const reporter = raw.reporter as { email?: string; fullName?: string } | undefined
  return {
    id: docId(raw) || String(raw.id ?? ''),
    type: String(raw.type ?? 'other') as Report['type'],
    entityType: String(raw.entityType ?? 'other'),
    entityId: String(raw.entityId ?? ''),
    subject: raw.subject as string | undefined,
    detail: String(raw.detail ?? ''),
    status: String(raw.status ?? 'open') as ReportStatus,
    reporter: reporter?.email
      ? { email: reporter.email, fullName: reporter.fullName }
      : undefined,
    createdAt: String(raw.createdAt ?? ''),
  }
}

function mapCompatibilityRecord(raw: Record<string, unknown>) {
  const part = raw.part as Record<string, unknown> | undefined
  const deviceModel = raw.deviceModel as Record<string, unknown> | undefined
  return {
    id: docId(raw) || String(raw.id ?? ''),
    part: {
      id: docId(part),
      name: String(part?.name ?? ''),
      slug: part?.slug as string | undefined,
      partNumber: part?.partNumber as string | undefined,
    },
    deviceModel: {
      id: docId(deviceModel),
      brand: String(deviceModel?.brand ?? ''),
      model: String(deviceModel?.model ?? ''),
      modelNumber: deviceModel?.modelNumber as string | undefined,
    },
    status: String(raw.status ?? 'community_reported') as
      | 'confirmed'
      | 'merchant_reported'
      | 'community_reported',
    source: String(raw.source ?? ''),
    notes: raw.notes as string | undefined,
    createdAt: String(raw.createdAt ?? ''),
  }
}
