import type { Availability } from '../../types'

export const availabilityOptions: { value: Availability; label: string }[] = [
  { value: 'IN_STOCK', label: 'In stock' },
  { value: 'LOW_STOCK', label: 'Low stock' },
  { value: 'PRE_ORDER', label: 'Pre-order' },
  { value: 'OUT_OF_STOCK', label: 'Out of stock' },
]
