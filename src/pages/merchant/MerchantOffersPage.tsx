import { useMemo, useState } from 'react'
import { PlusCircle } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { EmptyState } from '../../components/common/EmptyState'
import { Skeleton } from '../../components/common/Primitives'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Field, Select } from '../../components/common/Form'
import { Input } from '../../components/ui/input'
import { merchantNav, useMerchantContext } from './context'
import { useMerchantMutations } from '../../lib/hooks/useApi'
import { availabilityMeta, cn, formatPrice, toneDot } from '../../lib/utils'
import type { Availability } from '../../types'
import { availabilityOptions } from './ProductForm'
import { ApiError } from '../../lib/api/client'

const toAvailability = (value?: string): Availability => {
  if (value === 'unavailable') return 'OUT_OF_STOCK'
  return 'IN_STOCK'
}

export function MerchantOffersPage() {
  const { offers, products, isLoading } = useMerchantContext()
  const { createOffer, updateOffer } = useMerchantMutations()

  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftPrice, setDraftPrice] = useState(0)
  const [draftAvailability, setDraftAvailability] = useState<Availability>('IN_STOCK')
  const [showAdd, setShowAdd] = useState(false)
  const [newProductId, setNewProductId] = useState('')
  const [newPrice, setNewPrice] = useState(0)
  const [newCondition, setNewCondition] = useState<'new' | 'used' | 'refurbished'>('new')
  const [formError, setFormError] = useState<string | null>(null)

  const quotedIds = useMemo(() => new Set(offers.map((o) => o.productId)), [offers])
  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

  const startEdit = (offerId: string, price: number, availability: Availability) => {
    setEditingId(offerId)
    setDraftPrice(price)
    setDraftAvailability(availability)
  }

  const saveEdit = (offerId: string) => {
    updateOffer.mutate(
      {
        id: offerId,
        patch: {
          price: draftPrice,
          availability: draftAvailability === 'IN_STOCK' ? 'available' : 'unavailable',
        },
      },
      { onSuccess: () => setEditingId(null) },
    )
  }

  const submitNewOffer = () => {
    setFormError(null)
    createOffer.mutate(
      {
        productId: newProductId,
        price: newPrice,
        condition: newCondition,
        availability: 'available',
      },
      {
        onSuccess: () => {
          setShowAdd(false)
          setNewProductId('')
          setNewPrice(0)
        },
        onError: (error) =>
          setFormError(error instanceof ApiError ? error.message : 'Could not create offer.'),
      },
    )
  }

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Offers"
      subtitle="Prices and availability across your storefront"
      headerExtra={
        <Button size="sm" onClick={() => setShowAdd(!showAdd)}>
          <PlusCircle size={13} /> Add offer
        </Button>
      }
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 06</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Price book</span>
        </div>
        <h1 className="display-md text-frost">
          Manage <em className="serif-accent signal-text">offers.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          One offer per product. Only approved merchants publish — pending storefronts stay draft.
        </p>
      </div>

      {showAdd && (
        <div className="mb-8 border border-signal/25 bg-signal/[0.04] p-5">
          <h2 className="mb-4 font-display text-[15px] text-frost">New offer on a catalog product</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Product" className="sm:col-span-2">
              <Select value={newProductId} onChange={(event) => setNewProductId(event.target.value)}>
                <option value="">Select a product…</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id} disabled={quotedIds.has(product.id)}>
                    {product.name}
                    {quotedIds.has(product.id) ? ' (already quoted)' : ''}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Price (USD)">
              <Input type="number" min={1} value={newPrice || ''} onChange={(event) => setNewPrice(Number(event.target.value))} />
            </Field>
            <Field label="Condition">
              <Select value={newCondition} onChange={(event) => setNewCondition(event.target.value as typeof newCondition)}>
                <option value="new">New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </Select>
            </Field>
          </div>
          {formError && (
            <p className="mt-3 border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
              {formError}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <Button size="sm" onClick={submitNewOffer} disabled={!newProductId || !newPrice || createOffer.isPending}>
              Publish offer
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-16" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <EmptyState
          icon={PlusCircle}
          title="No offers yet."
          copy="Publish an offer on any catalog product to appear in the index."
          action={<Button onClick={() => setShowAdd(true)}>Add your first offer</Button>}
        />
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Product', 'Price', 'Availability', 'Condition', 'Status', 'Updated', ''].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {offers.map((offer) => {
                const product = productById.get(offer.productId)
                const meta = availabilityMeta[toAvailability(offer.availability === 'IN_STOCK' ? 'available' : 'unavailable')]
                const isEditing = editingId === offer.id
                return (
                  <tr key={offer.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {product && (
                          <img src={product.image} alt="" className="h-9 w-12 border border-white/10 object-cover" />
                        )}
                        <div>
                          <p className="font-display text-[13px] text-frost">
                            {product?.name ?? offer.productName ?? offer.productId}
                          </p>
                          <Badge tone={offer.status === 'inactive' ? 'muted' : 'signal'}>
                            {offer.status ?? 'active'}
                          </Badge>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <Input
                          type="number"
                          min={1}
                          value={draftPrice}
                          onChange={(event) => setDraftPrice(Number(event.target.value))}
                          className="h-9 w-28"
                        />
                      ) : (
                        <span className="mono text-[14px] text-frost">{formatPrice(offer.price)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <Select
                          value={draftAvailability}
                          onChange={(event) => setDraftAvailability(event.target.value as Availability)}
                          className="h-9 w-36"
                        >
                          {availabilityOptions.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </Select>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-chrome/70">
                          <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} /> {meta.label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] capitalize text-chrome/60">
                      {offer.condition}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={offer.status === 'inactive' ? 'muted' : 'signal'}>
                        {offer.status === 'inactive' ? 'Inactive' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10px] text-muted">
                      {offer.updatedAt ? new Date(offer.updatedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => saveEdit(offer.id)} disabled={updateOffer.isPending}>
                            Save
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startEdit(offer.id, offer.price, toAvailability(offer.availability))}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={updateOffer.isPending}
                            onClick={() =>
                              updateOffer.mutate({
                                id: offer.id,
                                patch: { status: offer.status === 'inactive' ? 'active' : 'inactive' },
                              })
                            }
                          >
                            {offer.status === 'inactive' ? 'Activate' : 'Deactivate'}
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        One offer per product · pending merchants cannot publish · changes are ownership-checked
      </p>
    </DashboardShell>
  )
}
