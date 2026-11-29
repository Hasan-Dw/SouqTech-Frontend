import { useState } from 'react'
import { PlusCircle, Trash2 } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { EmptyState } from '../../components/common/EmptyState'
import { Field, Select } from '../../components/common/Form'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { merchantNav, useMerchantContext } from './context'
import { useMerchantMutations } from '../../lib/hooks/useApi'
import { ApiError } from '../../lib/api/client'
import { formatPrice } from '../../lib/utils'
import type { WorkshopServiceItem } from '../../types'

type Draft = {
  name: string
  description: string
  price: number
  unit: string
  turnaround: string
  isActive: boolean
}

const emptyDraft: Draft = {
  name: '',
  description: '',
  price: 0,
  unit: 'job',
  turnaround: '',
  isActive: true,
}

export function MerchantWorkshopServicesPage() {
  const { merchant, isLoading } = useMerchantContext()
  const { updateMerchant } = useMerchantMutations()

  const [showForm, setShowForm] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [form, setForm] = useState<Draft>(emptyDraft)
  const [formError, setFormError] = useState<string | null>(null)

  const services = merchant?.services ?? []

  const persist = (next: WorkshopServiceItem[]) => {
    if (!merchant) return
    setFormError(null)
    updateMerchant.mutate(
      { id: merchant.id, patch: { services: next.map(({ id: _id, ...rest }) => rest) } },
      { onError: (error) => setFormError(error instanceof ApiError ? error.message : 'Could not save services.') },
    )
  }

  const startEdit = (service: WorkshopServiceItem, index: number) => {
    setEditingIndex(index)
    setForm({
      name: service.name,
      description: service.description ?? '',
      price: service.price ?? 0,
      unit: service.unit ?? 'job',
      turnaround: service.turnaround ?? '',
      isActive: service.isActive ?? true,
    })
    setShowForm(true)
  }

  const submit = () => {
    const item: WorkshopServiceItem = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      price: form.price || undefined,
      currency: 'USD',
      unit: form.unit.trim() || undefined,
      turnaround: form.turnaround.trim() || undefined,
      isActive: form.isActive,
    }
    const next = [...services]
    if (editingIndex === null) next.push(item)
    else next[editingIndex] = { ...next[editingIndex], ...item }
    persist(next)
    setForm(emptyDraft)
    setShowForm(false)
    setEditingIndex(null)
  }

  const remove = (index: number) => {
    persist(services.filter((_, i) => i !== index))
  }

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Services"
      subtitle="Workshop services attached to your storefront"
      headerExtra={
        <Button size="sm" onClick={() => (showForm ? (setShowForm(false), setEditingIndex(null), setForm(emptyDraft)) : setShowForm(true))}>
          <PlusCircle size={13} /> {showForm ? 'Close' : 'Add service'}
        </Button>
      }
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 07</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Service menu</span>
        </div>
        <h1 className="display-md text-frost">
          Workshop <em className="serif-accent signal-text">services.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          If your storefront includes a repair bench, publish its services here — they appear on
          your merchant profile and in the workshop index.
        </p>
      </div>

      {showForm && (
        <div className="mb-8 border border-signal/25 bg-signal/[0.04] p-5">
          <h2 className="mb-4 font-display text-[15px] text-frost">
            {editingIndex === null ? 'New service' : 'Edit service'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Service name" className="sm:col-span-2">
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. Board-level diagnosis"
              />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Input
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="What the service covers"
              />
            </Field>
            <Field label="Price (USD, optional)">
              <Input
                type="number"
                min={0}
                value={form.price || ''}
                onChange={(event) => setForm({ ...form, price: Number(event.target.value) })}
              />
            </Field>
            <Field label="Unit">
              <Input
                value={form.unit}
                onChange={(event) => setForm({ ...form, unit: event.target.value })}
                placeholder="job / hour / device"
              />
            </Field>
            <Field label="Turnaround" className="sm:col-span-2">
              <Input
                value={form.turnaround}
                onChange={(event) => setForm({ ...form, turnaround: event.target.value })}
                placeholder="e.g. 24–48 hours"
              />
            </Field>
            <Field label="Status" className="sm:col-span-2">
              <Select
                value={form.isActive ? 'active' : 'inactive'}
                onChange={(event) => setForm({ ...form, isActive: event.target.value === 'active' })}
              >
                <option value="active">Active — visible publicly</option>
                <option value="inactive">Inactive — hidden</option>
              </Select>
            </Field>
          </div>
          {formError && (
            <p className="mt-3 border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
              {formError}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <Button size="sm" onClick={submit} disabled={!form.name.trim() || updateMerchant.isPending}>
              {editingIndex === null ? 'Add service' : 'Save changes'}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setShowForm(false)
                setEditingIndex(null)
                setForm(emptyDraft)
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <p className="text-[13px] text-muted">Loading services…</p>
      ) : !merchant ? (
        <p className="border border-white/10 bg-[#0a1120]/80 p-6 text-[13px] text-chrome/60">
          No merchant profile yet — submit a merchant application first.
        </p>
      ) : services.length === 0 ? (
        <EmptyState
          icon={PlusCircle}
          title="No services listed."
          copy="Add repair or maintenance services to appear in the workshop index."
          action={<Button onClick={() => setShowForm(true)}>Add your first service</Button>}
        />
      ) : (
        <ul className="divide-y divide-white/[0.07] border border-white/10 bg-[#0a1120]/60">
          {services.map((service, index) => (
            <li key={service.id ?? index} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div className="min-w-0">
                <p className="font-display text-[14px] text-frost">{service.name}</p>
                <p className="mt-0.5 text-[12px] text-chrome/55">
                  {[service.description, service.turnaround].filter(Boolean).join(' · ') || '—'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="mono text-[14px] text-frost">
                    {service.price != null ? formatPrice(service.price) : 'Quote'}
                    {service.unit ? <span className="text-muted"> /{service.unit}</span> : null}
                  </div>
                  <Badge tone={service.isActive === false ? 'muted' : 'signal'}>
                    {service.isActive === false ? 'Inactive' : 'Active'}
                  </Badge>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => startEdit(service, index)}>
                    Edit
                  </Button>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="flex h-8 w-8 items-center justify-center border border-white/12 text-muted transition-colors hover:border-ember/40 hover:text-ember"
                    aria-label={`Remove ${service.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardShell>
  )
}
