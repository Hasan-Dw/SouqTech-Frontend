// Frontend-facing types. API payloads are mapped into these shapes by
// feature services in src/lib/services — pages never see raw API objects.

export type UserRole = 'customer' | 'merchant' | 'workshop' | 'admin'

export type ApiRole = 'customer' | 'merchant' | 'admin'

export type Availability = 'IN_STOCK' | 'LOW_STOCK' | 'PRE_ORDER' | 'OUT_OF_STOCK'

export type OfferCondition = 'new' | 'used' | 'refurbished'

export type CompatibilityStatus =
  | 'CONFIRMED'
  | 'MERCHANT_REPORTED'
  | 'COMMUNITY_REPORTED'
  | 'UNKNOWN'

export type City = 'Damascus' | 'Aleppo' | 'Latakia' | 'Homs' | 'Tartus' | string

export type MerchantStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED'

export type ApplicationStatus = MerchantStatus | 'UNDER_REVIEW'

export type ReportStatus = 'open' | 'in_review' | 'resolved' | 'dismissed'

export type ProductType = 'device' | 'spare_part'

export interface Spec {
  label: string
  value: string
}

export interface Category {
  id: string
  slug: string
  name: string
  nameAr?: string
  parentId?: string | null
  productTypes: ProductType[]
  comparisonGroup?: string
  productCount?: number
  count?: number
  image?: string
  blurb?: string
  code?: string
  children?: Category[]
}

export interface Product {
  id: string
  slug: string
  name: string
  nameAr?: string
  shortName: string
  brand: string
  brandAr?: string
  category: string
  categoryName?: string
  type: ProductType
  image: string
  summary: string
  specs: Spec[]
  priceFrom: number | null
  currency: 'USD'
  merchantCount: number
  availability: Availability
  rating?: number
  reviews?: number
  badge?: string
  catalogCode: string
  released: string
  featured?: boolean
  modelNumber?: string
  partNumber?: string
  deviceModelId?: string | null
  specifications?: Record<string, string | number | boolean>
  comparisonGroup?: string
  isActive?: boolean
  createdAt?: string
}

export interface Merchant {
  id: string
  slug: string
  name: string
  nameAr?: string
  city: string
  district?: string
  address?: string
  rating?: number
  reviewCount?: number
  verified: boolean
  status?: MerchantStatus
  statusReason?: string
  since: number
  specialties: string[]
  monogram: string
  phone?: string
  email?: string
  website?: string
  description?: string
  type: 'store' | 'workshop'
  responseTime?: string
  activeOfferCount?: number
  services?: WorkshopServiceItem[]
  createdAt?: string
}

export interface Offer {
  id: string
  productId: string
  productName?: string
  productSlug?: string
  merchantId: string
  price: number
  currency: string
  condition: OfferCondition
  availability: Availability
  quantity?: number
  status?: 'active' | 'inactive'
  description?: string
  contactPhone?: string
  url?: string
  updatedAt: string
  createdAt?: string
  merchant?: Merchant
  note?: string
  deliveryDays?: number
  warrantyMonths?: number
}

export interface OfferWithMerchant {
  offer: Offer
  merchant: Merchant
}

export interface WorkshopServiceItem {
  id?: string
  name: string
  description?: string
  price?: number
  currency?: string
  unit?: string
  turnaround?: string
  isActive?: boolean
}

export interface Workshop {
  id: string
  slug: string
  name: string
  city: string
  district?: string
  address?: string
  verified: boolean
  type: 'workshop'
  services: WorkshopServiceItem[]
  monogram: string
  image: string
  phone?: string
  description?: string
  activeOfferCount?: number
  turnaround?: string
  rating?: number
  createdAt?: string
}

export interface CompatibilityPart {
  id: string
  partId: string
  part: string
  partSlug?: string
  category: string
  status: CompatibilityStatus
  note: string
  priceFrom: number | null
}

export interface DeviceModel {
  id: string
  slug: string
  name: string
  subtitle: string
  brand: string
  brandAr?: string
  family?: string
  model: string
  modelNumber?: string
  year?: number
  image: string
  catalogCode: string
  categorySlug?: string
  specifications?: Record<string, string | number | boolean>
}

export interface Device extends DeviceModel {
  compatibility?: CompatibilityPart[]
}

export interface PricePoint {
  date: string
  label: string
  price: number
}

export interface MarketStats {
  products: number
  merchants: number
  deviceModels?: number
  offers: number
  categories?: number
  cities?: number
}

// ---- Accounts & roles ----

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status?: 'active' | 'suspended'
  city?: string
  phone?: string
  address?: string
  createdAt: string
  verified: boolean
  merchantId?: string
}

export interface AuthTokens {
  accessToken: string
  user: ApiUser
}

export interface ApiUser {
  id: string
  email: string
  role: ApiRole
  status: 'active' | 'suspended'
  fullName?: string
  phone?: string
  city?: string
  address?: string
  createdAt?: string
}

export interface MerchantApplication {
  id: string
  businessName: string
  contactName: string
  email: string
  phone: string
  city: string
  district?: string
  specialties: string[]
  type: 'store' | 'workshop'
  note: string
  status: ApplicationStatus
  submittedAt: string
  reviewedAt?: string
  statusReason?: string
}

// ---- Admin ----

export type ReportType =
  | 'price_mismatch'
  | 'counterfeit'
  | 'scam'
  | 'bad_actor'
  | 'other'

export interface Report {
  id: string
  type: ReportType
  entityType: string
  entityId: string
  subject?: string
  detail: string
  status: ReportStatus
  reporter?: { email: string; fullName?: string }
  createdAt: string
}

export interface AdminOffer {
  id: string
  productId: string
  productName: string
  merchantId: string
  merchantName: string
  price: number
  currency: string
  condition: OfferCondition
  availability: 'available' | 'unavailable'
  status: 'active' | 'inactive'
  quantity?: number
  description?: string
  createdAt: string
  updatedAt?: string
}

export interface AuditLog {
  id: string
  actor: { email: string; fullName?: string; role: string }
  action: string
  entityType: string
  entityId?: string
  detail?: string
  createdAt: string
}

export interface AdminUser {
  id: string
  email: string
  fullName?: string
  phone?: string
  role: ApiRole
  status: 'active' | 'suspended'
  city?: string
  createdAt: string
}

export interface CompatibilityRecord {
  id: string
  part: { id: string; name: string; slug?: string; partNumber?: string }
  deviceModel: { id: string; brand: string; model: string; modelNumber?: string }
  status: 'confirmed' | 'merchant_reported' | 'community_reported'
  source: string
  notes?: string
  createdAt: string
}

export interface AdminStats {
  users: number
  merchants: number
  totalMerchants?: number
  products: number
  totalProducts?: number
  offers: number
  compatibilities: number
  openReports: number
}

export interface SavedComparison {
  id: string
  name?: string
  createdAt?: string
  products: Product[]
}
