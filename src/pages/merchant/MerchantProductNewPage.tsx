import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Field, Select } from '../../components/common/Form'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { merchantNav, useMerchantContext } from './context'
import { useMerchantMutations } from '../../lib/hooks/useApi'
import { ApiError } from '../../lib/api/client'

export function MerchantProductNewPage() {
  const navigate = useNavigate()
  const { products, offers, pending } = useMerchantContext()
  const { createOffer } = useMerchantMutations()

  const quotedIds = useMemo(() => new Set(offers.map((offer) => offer.productId)), [offers])
  const candidates = useMemo(
    () => products.filter((product) => !quotedIds.has(product.id)),
    [products, quotedIds],
  )

  const [productId, setProductId] = useState('')
  const [price, setPrice] = useState(0)
  const [condition, setCondition] = useState<'new' | 'used' | 'refurbished'>('new')
  const [formError, setFormError] = useState<string | null>(null)

  const submit = () => {
    setFormError(null)
    createOffer.mutate(
      { productId, price, condition, availability: 'available' },
      {
        onSuccess: () => navigate('/merchant/offers'),
        onError: (error) =>
          setFormError(error instanceof ApiError ? error.message : 'Could not create offer.'),
      },
    )
  }

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="New offer"
      subtitle="Quote a catalog product"
    >
      <div className="mb-8">
        <Link
          to="/merchant/products"
          className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-signal"
        >
          <ArrowLeft size={13} /> All products
        </Link>
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 04</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Create offer</span>
        </div>
        <h1 className="display-md text-frost">
          Quote a <em className="serif-accent signal-text">product.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          The catalog is managed by SouqTech — pick a product and set your price. One offer per
          product.
        </p>
        {pending && (
          <p className="mt-3 max-w-[56ch] border border-ember/30 bg-ember/[0.06] px-4 py-3 text-[12.5px] leading-relaxed text-chrome/70">
            Your storefront is still <strong className="text-ember">pending approval</strong> —
            the offer will be saved but won't go live until an admin approves you.
          </p>
        )}
      </div>

      <div className="max-w-3xl border border-white/10 bg-[#0a1120]/80 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Catalog product" className="sm:col-span-2">
            <Select value={productId} onChange={(event) => setProductId(event.target.value)}>
              <option value="">Select a product…</option>
              {candidates.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} — {product.brand}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Your price (USD)">
            <Input
              type="number"
              min={1}
              value={price || ''}
              onChange={(event) => setPrice(Number(event.target.value))}
            />
          </Field>
          <Field label="Condition">
            <Select
              value={condition}
              onChange={(event) => setCondition(event.target.value as typeof condition)}
            >
              <option value="new">New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </Select>
          </Field>
        </div>
        {formError && (
          <p className="mt-4 border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
            {formError}
          </p>
        )}
        <div className="mt-6 flex items-center gap-3">
          <Button onClick={submit} disabled={!productId || !price || createOffer.isPending}>
            {createOffer.isPending ? 'Publishing…' : 'Publish offer'}
          </Button>
          <Button asChild variant="ghost">
            <Link to="/merchant/offers">Cancel</Link>
          </Button>
        </div>
      </div>
    </DashboardShell>
  )
}
