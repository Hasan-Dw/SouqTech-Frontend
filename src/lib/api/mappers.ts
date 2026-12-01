import type {
  ApiUser,
  Availability,
  Category,
  CompatibilityStatus,
  DeviceModel,
  Merchant,
  Offer,
  OfferCondition,
  Product,
  Spec,
  User,
  UserRole,
  Workshop,
  WorkshopServiceItem,
} from '../../types'

// ---- raw API shapes (loose — backend returns lean docs) ----

export interface ApiCategory {
  _id?: string
  id?: string
  name: string
  nameAr?: string
  slug: string
  parent?: string | { _id?: string; id?: string } | null
  productTypes?: string[]
  comparisonGroup?: string
  productCount?: number
  children?: ApiCategory[]
  image?: string
  images?: string[]
}

export interface ApiOffer {
  _id?: string
  id?: string
  product?: string | { _id?: string; id?: string; name?: string; slug?: string }
  merchant?: string | ApiMerchant
  price: number
  currency?: string
  condition?: OfferCondition
  availability?: 'available' | 'unavailable'
  status?: 'active' | 'inactive'
  quantity?: number
  description?: string
  contactPhone?: string
  url?: string
  createdAt?: string
  updatedAt?: string
}

export interface ApiMerchant {
  _id?: string
  id?: string
  owner?: string
  name: string
  nameAr?: string
  slug: string
  description?: string
  city?: string
  district?: string
  address?: string
  phone?: string
  email?: string
  website?: string
  type?: 'store' | 'workshop'
  status?: 'pending' | 'approved' | 'rejected' | 'suspended'
  statusReason?: string
  specialties?: string[]
  services?: ApiService[]
  activeOfferCount?: number
  createdAt?: string
  updatedAt?: string
}

export interface ApiService {
  _id?: string
  name: string
  description?: string
  price?: number
  currency?: string
  unit?: string
  turnaround?: string
  isActive?: boolean
}

export interface ApiProduct {
  _id?: string
  id?: string
  name: string
  nameAr?: string
  slug: string
  brand: string
  brandAr?: string
  category?: string | ApiCategory | null
  type?: 'device' | 'spare_part'
  modelNumber?: string
  partNumber?: string
  deviceModel?: string | { _id?: string; id?: string } | null
  aliases?: string[]
  specifications?: Record<string, string | number | boolean>
  comparisonGroup?: string
  isActive?: boolean
  offers?: ApiOffer[]
  image?: string
  images?: string[]
  offerCount?: number
  minPrice?: number | null
  latestOfferAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface ApiDeviceModel {
  _id?: string
  id?: string
  brand: string
  brandAr?: string
  family?: string
  model: string
  modelAr?: string
  modelNumber?: string
  aliases?: string[]
  category?: string | ApiCategory | null
  specifications?: Record<string, string | number | boolean>
  isActive?: boolean
  image?: string
  images?: string[]
  createdAt?: string
}

export interface ApiCompatibility {
  _id?: string
  id?: string
  part?: string | { _id?: string; id?: string; name?: string; nameAr?: string; slug?: string; brand?: string; partNumber?: string; type?: string }
  deviceModel?: string | { _id?: string; id?: string; brand?: string; model?: string; modelNumber?: string }
  status?: 'confirmed' | 'merchant_reported' | 'community_reported'
  source?: string
  notes?: string
  createdAt?: string
}

// ---- helpers ----

export const docId = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    const v = value as { _id?: unknown; id?: unknown }
    if (typeof v._id === 'string') return v._id
    if (typeof v.id === 'string') return v.id
    if (v._id && typeof v._id === 'object' && 'toString' in v._id) {
      return String(v._id)
    }
  }
  return ''
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'ST'

const yearOf = (value?: string) => {
  if (!value) return new Date().getFullYear()
  const year = new Date(value).getFullYear()
  return Number.isFinite(year) ? year : new Date().getFullYear()
}

export function mapAvailability(
  availability?: 'available' | 'unavailable',
  quantity?: number,
): Availability {
  if (availability === 'unavailable') return 'OUT_OF_STOCK'
  if (typeof quantity === 'number' && quantity <= 0) return 'OUT_OF_STOCK'
  return 'IN_STOCK'
}

export function mapConditionLabel(condition?: OfferCondition) {
  switch (condition) {
    case 'used':
      return 'Used'
    case 'refurbished':
      return 'Refurbished'
    default:
      return 'New'
  }
}

const IMAGE_BY_KEYWORD: [RegExp, string][] = [
  [/laptop|notebook|macbook/i, '/media/laptop-silver.jpg'],
  [/phone|smartphone|mobile/i, '/media/design-desk.jpg'],
  [/tablet|ipad|pad\b/i, '/media/design-desk.jpg'],
  [/battery|charg/i, '/media/chip-macro.jpg'],
  [/display|lcd|screen|monitor/i, '/media/monitor.jpg'],
  [/gpu|graphic|video card/i, '/media/gpu.jpg'],
  [/cpu|processor|chip/i, '/media/cpu-socket.jpg'],
  [/ssd|hdd|storage|drive/i, '/media/hdd.jpg'],
  [/keyboard/i, '/media/keyboard.jpg'],
  [/headphone|earbud|audio/i, '/media/headphones.jpg'],
  [/case|tower|pc\b/i, '/media/pc-case.jpg'],
  [/ram|memory/i, '/media/pc-rgb.jpg'],
]

export function pickImage(...parts: (string | undefined | null)[]) {
  const haystack = parts.filter(Boolean).join(' ')
  for (const [pattern, image] of IMAGE_BY_KEYWORD) {
    if (pattern.test(haystack)) return image
  }
  return '/media/hero-laptop.jpg'
}

export function mapCategory(raw: ApiCategory): Category {
  return {
    id: docId(raw),
    slug: raw.slug,
    name: raw.name,
    nameAr: raw.nameAr,
    parentId:
      typeof raw.parent === 'object' && raw.parent
        ? docId(raw.parent) || null
        : typeof raw.parent === 'string'
          ? raw.parent
          : null,
    productTypes: (raw.productTypes ?? []) as Category['productTypes'],
    comparisonGroup: raw.comparisonGroup ?? raw.slug,
    productCount: raw.productCount,
    count: raw.productCount,
    image: raw.images?.[0] ?? raw.image ?? pickImage(raw.name, raw.slug),
    code: raw.slug.slice(0, 4).toUpperCase(),
    children: raw.children?.map(mapCategory),
  }
}

export function mapProduct(raw: ApiProduct): Product {
  const category =
    typeof raw.category === 'object' && raw.category ? raw.category : null
  const categorySlug = category?.slug ?? (typeof raw.category === 'string' ? raw.category : '')
  const offers = raw.offers ?? []
  const cheapest = offers.length
    ? offers.reduce((min, offer) => (offer.price < min.price ? offer : min))
    : null
  const specs: Spec[] = Object.entries(raw.specifications ?? {}).map(
    ([label, value]) => ({ label, value: String(value) }),
  )
  const availability = cheapest
    ? mapAvailability(cheapest.availability, cheapest.quantity)
    : 'OUT_OF_STOCK'
  const shortName = raw.name
    .replace(/\s*[-–]\s*(i\d|Intel|AMD|\d+GB|\d+TB).*$/i, '')
    .trim()
  return {
    id: docId(raw),
    slug: raw.slug,
    name: raw.name,
    nameAr: raw.nameAr,
    shortName: shortName.length > 4 ? shortName : raw.name,
    brand: raw.brand,
    brandAr: raw.brandAr,
    category: categorySlug,
    categoryName: category?.name,
    type: raw.type ?? 'device',
    image:
      raw.images?.[0] ?? raw.image ?? pickImage(raw.name, raw.brand, categorySlug, raw.type),
    summary: '',
    specs,
    priceFrom: raw.minPrice ?? cheapest?.price ?? null,
    currency: 'USD',
    merchantCount: raw.offerCount ?? offers.length,
    availability,
    catalogCode: raw.modelNumber ?? raw.partNumber ?? raw.slug.toUpperCase(),
    released: yearOf(raw.createdAt) ? String(yearOf(raw.createdAt)) : '',
    modelNumber: raw.modelNumber,
    partNumber: raw.partNumber,
    deviceModelId:
      typeof raw.deviceModel === 'object' && raw.deviceModel
        ? docId(raw.deviceModel)
        : typeof raw.deviceModel === 'string'
          ? raw.deviceModel
          : null,
    specifications: raw.specifications,
    comparisonGroup: raw.comparisonGroup ?? category?.comparisonGroup ?? categorySlug,
    isActive: raw.isActive,
    createdAt: raw.createdAt,
  }
}

export function mapOffer(raw: ApiOffer): Offer {
  const merchant =
    typeof raw.merchant === 'object' && raw.merchant ? raw.merchant : null
  const product =
    typeof raw.product === 'object' && raw.product ? raw.product : null
  return {
    id: docId(raw),
    productId: product ? docId(product) : typeof raw.product === 'string' ? raw.product : '',
    productName: product?.name,
    productSlug: product?.slug,
    merchantId: merchant ? docId(merchant) : typeof raw.merchant === 'string' ? raw.merchant : '',
    price: raw.price,
    currency: raw.currency ?? 'USD',
    condition: raw.condition ?? 'new',
    availability: mapAvailability(raw.availability, raw.quantity),
    quantity: raw.quantity,
    status: raw.status,
    description: raw.description,
    contactPhone: raw.contactPhone,
    url: raw.url,
    updatedAt: raw.updatedAt ?? raw.createdAt ?? '',
    createdAt: raw.createdAt,
    merchant: merchant ? mapMerchant(merchant) : undefined,
  }
}

export function mapMerchant(raw: ApiMerchant): Merchant {
  const type = raw.type === 'workshop' ? 'workshop' : 'store'
  return {
    id: docId(raw),
    slug: raw.slug,
    name: raw.name,
    nameAr: raw.nameAr,
    city: raw.city ?? '',
    district: raw.district,
    address: raw.address,
    verified: raw.status === 'approved' || !raw.status,
    status: (raw.status?.toUpperCase() as Merchant['status']) ?? 'APPROVED',
    statusReason: raw.statusReason,
    since: yearOf(raw.createdAt),
    specialties: raw.specialties ?? [],
    monogram: initials(raw.name),
    phone: raw.phone,
    email: raw.email,
    website: raw.website,
    description: raw.description,
    type,
    activeOfferCount: raw.activeOfferCount,
    services: raw.services?.map(mapService),
    createdAt: raw.createdAt,
  }
}

export function mapService(raw: ApiService): WorkshopServiceItem {
  return {
    id: raw._id,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    currency: raw.currency ?? 'USD',
    unit: raw.unit,
    turnaround: raw.turnaround,
    isActive: raw.isActive,
  }
}

export function mapWorkshop(raw: ApiMerchant): Workshop {
  const merchant = mapMerchant(raw)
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
}

export function mapDeviceModel(raw: ApiDeviceModel): DeviceModel {
  const category =
    typeof raw.category === 'object' && raw.category ? raw.category : null
  const categorySlug = category?.slug ?? (typeof raw.category === 'string' ? raw.category : '')
  const model = String(raw.model ?? '')
  const brand = String(raw.brand ?? '')
  const name =
    brand && model.toLowerCase().startsWith(brand.toLowerCase())
      ? model
      : `${brand} ${model}`.trim()
  return {
    id: docId(raw),
    slug: docId(raw),
    name,
    subtitle: [raw.family, raw.modelNumber].filter(Boolean).join(' · '),
    brand: raw.brand,
    brandAr: raw.brandAr,
    family: raw.family,
    model: raw.model,
    modelNumber: raw.modelNumber,
    year: yearOf(raw.createdAt),
    image:
      raw.images?.[0] ?? raw.image ?? pickImage(raw.brand, raw.model, categorySlug),
    catalogCode: raw.modelNumber ?? docId(raw).slice(-8).toUpperCase(),
    categorySlug,
    specifications: raw.specifications,
  }
}

export function mapCompatibilityStatus(
  status?: 'confirmed' | 'merchant_reported' | 'community_reported',
): CompatibilityStatus {
  switch (status) {
    case 'confirmed':
      return 'CONFIRMED'
    case 'merchant_reported':
      return 'MERCHANT_REPORTED'
    case 'community_reported':
      return 'COMMUNITY_REPORTED'
    default:
      return 'UNKNOWN'
  }
}

export function mapCompatibilityPart(raw: ApiCompatibility): {
  id: string
  partId: string
  part: string
  partSlug?: string
  category: string
  status: CompatibilityStatus
  note: string
  priceFrom: number | null
} | null {
  const part = typeof raw.part === 'object' && raw.part ? raw.part : null
  if (!part) return null
  return {
    id: docId(raw),
    partId: docId(part),
    part: part.name ?? part.nameAr ?? 'Spare part',
    partSlug: part.slug,
    category: part.type === 'spare_part' ? 'Spare part' : 'Part',
    status: mapCompatibilityStatus(raw.status),
    note: raw.notes ?? '',
    priceFrom: null,
  }
}

export function mapUser(raw: ApiUser): User {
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
