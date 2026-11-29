export enum UserRole {
  Customer = 'customer',
  Merchant = 'merchant',
  Admin = 'admin',
}

export enum UserStatus {
  Active = 'active',
  Suspended = 'suspended',
}

export enum MerchantStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
  Suspended = 'suspended',
}

export enum MerchantType {
  Store = 'store',
  Workshop = 'workshop',
}

export enum ProductType {
  Device = 'device',
  SparePart = 'spare_part',
}

export enum OfferCondition {
  New = 'new',
  Used = 'used',
  Refurbished = 'refurbished',
}

export enum OfferStatus {
  Active = 'active',
  Inactive = 'inactive',
}

export enum AvailabilityStatus {
  Available = 'available',
  Unavailable = 'unavailable',
}

export enum CompatibilityStatus {
  Confirmed = 'confirmed',
  MerchantReported = 'merchant_reported',
  CommunityReported = 'community_reported',
}

export enum CompatibilitySource {
  Merchant = 'merchant',
  Admin = 'admin',
  Import = 'import',
}

export enum ProductSort {
  Relevance = 'relevance',
  PriceAsc = 'price_asc',
  PriceDesc = 'price_desc',
  Newest = 'newest',
}

export enum OfferSort {
  PriceAsc = 'price_asc',
  PriceDesc = 'price_desc',
  Newest = 'newest',
}

export enum ReportStatus {
  Open = 'open',
  InReview = 'in_review',
  Resolved = 'resolved',
  Dismissed = 'dismissed',
}

export enum ReportType {
  PriceMismatch = 'price_mismatch',
  Counterfeit = 'counterfeit',
  Scam = 'scam',
  BadActor = 'bad_actor',
  Other = 'other',
}
