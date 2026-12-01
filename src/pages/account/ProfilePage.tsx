import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'motion/react'
import { CheckCircle2 } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Field, Select } from '../../components/common/Form'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { customerNav } from './AccountPage'
import { useAuthStore } from '../../store/useAuthStore'

const CITIES = ['Damascus', 'Aleppo', 'Latakia', 'Homs', 'Tartus']

const schema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  phone: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  address: z.string().optional(),
})

type Values = z.infer<typeof schema>

export function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const updateUser = useAuthStore((state) => state.updateProfile)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.city || 'Damascus',
      address: user?.address || '',
    },
  })

  useEffect(() => {
    reset({
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.city || 'Damascus',
      address: user?.address || '',
    })
  }, [user, reset])

  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (values: Values) => {
    setError(null)
    try {
      await updateUser({
        name: values.fullName,
        phone: values.phone,
        city: values.city,
        address: values.address,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (error) {
      setError(
        error instanceof Error && error.message
          ? error.message
          : 'Could not save your profile. Please try again.',
      )
    }
  }

  return (
    <DashboardShell
      nav={customerNav}
      eyebrow="Customer account"
      title="Profile"
      subtitle="Your details, synced with your account"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">AC / 03</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Identity</span>
        </div>
        <h1 className="display-md text-frost">
          Profile <em className="serif-accent signal-text">details.</em>
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="max-w-2xl border border-white/10 bg-[#0a1120]/80 p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" error={errors.fullName?.message}>
            <Input {...register('fullName')} placeholder="Your name" autoComplete="name" />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <Input {...register('email')} type="email" placeholder="you@domain.com" autoComplete="email" />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <Input {...register('phone')} type="tel" placeholder="+963 …" autoComplete="tel" />
          </Field>
          <Field label="City" error={errors.city?.message}>
            <Select {...register('city')}>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Delivery address" error={errors.address?.message} className="sm:col-span-2">
            <Input {...register('address')} placeholder="Street, district, city" autoComplete="street-address" />
          </Field>
        </div>

        {error && (
          <p className="mt-4 border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
            {error}
          </p>
        )}
        <div className="mt-6 flex items-center gap-3">
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? 'Saving…' : 'Save profile'}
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
    </DashboardShell>
  )
}
