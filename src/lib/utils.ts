import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Availability, CompatibilityStatus } from '../types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const formatPrice = (value: number | null | undefined) =>
  value == null ? '—' : usd.format(value)

export const formatCompact = (value: number) =>
  new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

export const availabilityMeta: Record<
  Availability,
  { label: string; tone: 'signal' | 'ember' | 'muted' | 'electric' }
> = {
  IN_STOCK: { label: 'In stock', tone: 'signal' },
  LOW_STOCK: { label: 'Low stock', tone: 'ember' },
  PRE_ORDER: { label: 'Pre-order', tone: 'electric' },
  OUT_OF_STOCK: { label: 'Out of stock', tone: 'muted' },
}

export const compatibilityMeta: Record<
  CompatibilityStatus,
  { label: string; short: string; tone: 'signal' | 'electric' | 'ember' | 'muted'; description: string }
> = {
  CONFIRMED: {
    label: 'Confirmed',
    short: 'CONFIRMED',
    tone: 'signal',
    description: 'Tested and verified by the SouqTech compatibility lab.',
  },
  MERCHANT_REPORTED: {
    label: 'Merchant reported',
    short: 'MERCHANT',
    tone: 'electric',
    description: 'Reported as compatible by at least three verified merchants.',
  },
  COMMUNITY_REPORTED: {
    label: 'Community reported',
    short: 'COMMUNITY',
    tone: 'ember',
    description: 'Reported by device owners. Independent verification is pending.',
  },
  UNKNOWN: {
    label: 'Not verified',
    short: 'UNKNOWN',
    tone: 'muted',
    description: 'No reliable compatibility data yet. Check with the merchant before buying.',
  },
}

export const toneClasses = {
  signal: 'text-signal border-signal/30 bg-signal/10',
  electric: 'text-electric border-electric/30 bg-electric/10',
  ember: 'text-ember border-ember/30 bg-ember/10',
  muted: 'text-muted border-white/15 bg-white/5',
} as const

export const toneDot = {
  signal: 'bg-signal',
  electric: 'bg-electric',
  ember: 'bg-ember',
  muted: 'bg-muted',
} as const

export const categoryLabel = (slug: string) =>
  slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
