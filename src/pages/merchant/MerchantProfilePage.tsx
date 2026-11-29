import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'motion/react'
import { CheckCircle2 } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Field } from '../../components/common/Form'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { merchantNav, useMerchantContext } from './context'
import { useMerchantMutations } from '../../lib/hooks/useApi'
import { ApiError } from '../../lib/api/client'

const schema = z.object({
  description: z.string().min(10, 'Tell buyers who you are (10+ characters)'),
  address: z.string().min(3, 'Address is required'),
  phone: z.string().min(6, 'Phone is required'),
  email: z.string().email('Enter a valid email'),
})

type Values = z.infer<typeof schema>

export function MerchantProfilePage() {
  const { merchant, isLoading } = useMerchantContext()
  const { updateMerchant } = useMerchantMutations()
  const [saved, setSaved] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { description: '', address: '', phone: '', email: '' },
  })

  useEffect(() => {
    if (!merchant) return
    reset({
      description: merchant.description ?? '',
      address: merchant.address ?? '',
      phone: merchant.phone ?? '',
      email: merchant.email ?? '',
    })
  }, [merchant, reset])

  const onSubmit = (values: Values) => {
    if (!merchant) return
    setFormError(null)
    updateMerchant.mutate(
      { id: merchant.id, patch: values },
      {
        onSuccess: () => {
          setSaved(true)
          setTimeout(() => setSaved(false), 2500)
        },
        onError: (error) =>
          setFormError(error instanceof ApiError ? error.message : 'Could not save profile.'),
      },
    )
  }

  return (
    <DashboardShell
      nav={merchantNav}
      eyebrow="Merchant console"
      title="Profile"
      subtitle="What buyers see on your storefront"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">MCH / 09</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Storefront</span>
        </div>
        <h1 className="display-md text-frost">
          Public <em className="serif-accent signal-text">profile.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          This is the card buyers land on from the merchant directory. Keep it accurate — verified
          merchants get the badge.
        </p>
      </div>

      {isLoading ? (
        <p className="text-[13px] text-muted">Loading storefront…</p>
      ) : !merchant ? (
        <p className="border border-white/10 bg-[#0a1120]/80 p-6 text-[13px] text-chrome/60">
          No merchant profile yet — submit a merchant application first.
        </p>
      ) : (
        <div className="grid max-w-4xl gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4 border border-white/10 bg-[#0a1120]/80 p-6 lg:col-span-8"
          >
            <Field label="Store description" error={errors.description?.message}>
              <textarea
                {...register('description')}
                rows={4}
                className="w-full resize-y border border-white/15 bg-white/[0.03] px-4 py-3 font-mono text-[12px] text-frost outline-none focus:border-signal/70"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Address" error={errors.address?.message}>
                <Input {...register('address')} placeholder="Street, district" />
              </Field>
              <Field label="Phone" error={errors.phone?.message}>
                <Input {...register('phone')} type="tel" placeholder="+963 …" />
              </Field>
              <Field label="Public email" error={errors.email?.message}>
                <Input {...register('email')} type="email" placeholder="sales@…" />
              </Field>
              <Field label="City">
                <Input value={merchant.city} disabled className="opacity-60" />
              </Field>
            </div>
            {formError && (
              <p className="border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
                {formError}
              </p>
            )}
            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={isSubmitting || !isDirty || updateMerchant.isPending}>
                {isSubmitting || updateMerchant.isPending ? 'Saving…' : 'Save profile'}
              </Button>
              {saved && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-signal"
                >
                  <CheckCircle2 size={13} /> Saved
                </motion.span>
              )}
            </div>
          </form>

          <div className="lg:col-span-4">
            <div className="border border-white/10 bg-[#0a1120]/80 p-5">
              <span className="eyebrow text-muted">Preview</span>
              <div className="mt-4 border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center border border-signal/25 bg-signal/[0.07] font-display text-[13px] text-signal">
                    {merchant.monogram}
                  </div>
                  <div>
                    <p className="font-display text-[14px] text-frost">{merchant.name}</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                      {merchant.city}
                    </p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-[12px] leading-relaxed text-chrome/55">
                  {merchant.description || 'Your description appears here.'}
                </p>
              </div>
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/60">
                Live profile — changes publish immediately
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}
