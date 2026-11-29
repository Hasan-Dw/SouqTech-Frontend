import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Field, Select } from '../../components/common/Form'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { EmptyState } from '../../components/common/EmptyState'
import { merchantNav, useMerchantContext } from './context'
import { useMerchantMutations } from '../../lib/hooks/useApi'
import { useAllProducts } from '../../lib/hooks/useCatalog'
import { availabilityOptions } from './ProductForm'
import { ApiError } from '../../lib/api/client'
import { availabilityMeta, cn, formatPrice, toneDot } from '../../lib/utils'
import type { Availability } from '../../types'

const toAvailability = (value?: string): Availability =>
  value === 'unavailable' || value === 'OUT_OF_STOCK' ? 'OUT_OF_STOCK' : 'IN_STOCK'

export function MerchantProductEditPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { offers, products } = useMerchantContext()
  const { data: catalogProducts = [] } = useAllProducts()
  const { updateOffer } = useMerchantMutations()

  const product = useMemo(
    () => products.find((p) => p.id === id) ?? catalogProducts.find((p) => p.id === id),
    [products, catalogProducts, id],
  )
  const offer = useMemo(() => offers.find((o) => o.productId === id), [offers, id])

  const [price, setPrice] = useState<number | null>(null)
  const [availability, setAvailability] = useState<Availability | null>(null)
  const [condition, setCondition] = useState<'new' | 'used' | 'refurbished' | null>(null)
  const [saved, setSaved] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const currentPrice = price ?? offer?.price ?? product?.priceFrom ?? 0
  const currentAvailability = availability ?? toAvailability(offer?.availability)
  const currentCondition = condition ?? offer?.condition ?? 'new'

  const save = () => {
    if (!offer) return
    setFormError(null)
    updateOffer.mutate(
      {
        id: offer.id,
        patch: {
          price: currentPrice,
          availability: currentAvailability === 'IN_STOCK' ? 'available' : 'unavailable',
          condition: currentCondition,
        },
      },
      {
        onSuccess: () => {
          setSaved(true)
          setTimeout(() => navigate('/merchant/offers'), 1000)
        },
        onError: (error) =>
          setFormError(error instanceof ApiError ? error.message : 'Could not update offer.'),
      },
    )
  }

  if (!product || !offer) {
    return (
      <DashboardShell
        nav={merchantNav}
        eyebrow="Merchant console"
        title="Edit offer"
        subtitle="Offer not found"
      >
        <EmptyState
          icon={ArrowLeft}
          title="Offer not found."
          copy="You can only edit offers on your own storefront."
          action={
            <Button asChild>
              <Link to="/merchant/offers">Back to offers</Link>
            </Button>
          }
        />
      </DashboardShell>
    )
  }

  const meta = availabilityMeta[currentAvailability]

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Edit offer"
      subtitle={product.name}
    >
      <div className="mb-8">
        <Link
          to="/merchant/offers"
          className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-signal"
        >
          <ArrowLeft size={13} /> All offers
        </Link>
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 05</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Your offer</span>
        </div>
        <h1 className="display-md text-frost">
          Edit <em className="serif-accent signal-text">{product.shortName}.</em>
        </h1>
        <p className="mt-3 max-w-[60ch] border border-electric/25 bg-electric/[0.05] px-4 py-3 text-[12px] leading-relaxed text-chrome/60">
          This is a shared catalog product — specs are managed by SouqTech. You control your own
          offer: price, condition and availability.
        </p>
      </div>

      <div className="grid max-w-4xl gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="border border-white/10 bg-[#0a1120]/80">
            <img src={product.image} alt={product.name} className="aspect-[4/3] w-full object-cover" />
            <div className="space-y-2.5 p-5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                <span>Catalog code</span>
                <span className="text-chrome/75">{product.catalogCode}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                <span>Index floor</span>
                <span className="text-chrome/75">{formatPrice(product.priceFrom)}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                <span>Availability</span>
                <span className={cn('inline-flex items-center gap-1.5')}>
                  <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} /> {meta.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="border border-white/10 bg-[#0a1120]/80 p-6">
            <h2 className="mb-5 font-display text-[16px] text-frost">Your offer</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Your price (USD)" hint={`Index floor ${formatPrice(product.priceFrom)}`}>
                <Input
                  type="number"
                  min={1}
                  value={currentPrice || ''}
                  onChange={(event) => setPrice(Number(event.target.value))}
                />
              </Field>
              <Field label="Condition">
                <Select
                  value={currentCondition}
                  onChange={(event) =>
                    setCondition(event.target.value as 'new' | 'used' | 'refurbished')
                  }
                >
                  <option value="new">New</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </Select>
              </Field>
              <Field label="Availability">
                <Select
                  value={currentAvailability}
                  onChange={(event) => setAvailability(event.target.value as Availability)}
                >
                  {availabilityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            {formError && (
              <p className="mt-4 border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
                {formError}
              </p>
            )}
            <div className="mt-6 flex items-center gap-3">
              <Button onClick={save} disabled={updateOffer.isPending}>
                {updateOffer.isPending ? 'Saving…' : 'Save offer'}
              </Button>
              {saved && (
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-signal">
                  Offer updated — redirecting…
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
