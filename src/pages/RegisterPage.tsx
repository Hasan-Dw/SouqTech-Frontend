import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight } from 'lucide-react'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Field } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { useAuthStore, roleHome } from '../store/useAuthStore'
import { ApiError } from '../lib/api/client'

const schema = z
  .object({
    name: z.string().min(2, 'Full name is required'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z.string().min(8, 'At least 8 characters'),
    confirm: z.string().min(1, 'Confirm your password'),
    phone: z.string().optional(),
    terms: z.literal(true, { message: 'You must accept the terms' }),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match',
  })

type Values = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)
  const login = useAuthStore((state) => state.login)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { terms: false as unknown as true },
  })

  const onSubmit = async (values: Values) => {
    setFormError(null)
    try {
      await register({
        fullName: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
      })
      const user = await login(values.email, values.password)
      navigate(roleHome(user.role))
    } catch (error) {
      setFormError(
        error instanceof ApiError ? error.message : 'Registration failed. Please try again.',
      )
    }
  }

  return (
    <AuthLayout
      index="10"
      title="Create account"
      subtitle="One account for the whole marketplace — favourites, comparisons, price alerts and, if you're approved, a merchant storefront."
      footer={
        <p className="text-[13px] text-chrome/55">
          Already have an account?{' '}
          <Link to="/login" className="text-signal hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field label="Full name" error={errors.name?.message}>
          <Input {...registerField('name')} placeholder="e.g. Ahmad Khalil" autoComplete="name" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" error={errors.email?.message}>
            <Input {...registerField('email')} type="email" placeholder="you@domain.com" autoComplete="email" />
          </Field>
          <Field label="Phone (optional)" error={errors.phone?.message}>
            <Input {...registerField('phone')} type="tel" placeholder="+963 …" autoComplete="tel" />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message} hint="Minimum 8 characters">
            <Input {...registerField('password')} type="password" placeholder="••••••••" autoComplete="new-password" />
          </Field>
          <Field label="Confirm password" error={errors.confirm?.message}>
            <Input {...registerField('confirm')} type="password" placeholder="••••••••" autoComplete="new-password" />
          </Field>
        </div>

        <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-chrome/60">
          <input
            type="checkbox"
            {...registerField('terms')}
            className="mt-0.5 h-3.5 w-3.5 accent-[#315cff]"
          />
          <span>
            I agree to the marketplace terms and understand that merchant accounts require review
            before they can publish offers.
          </span>
        </label>
        {errors.terms && (
          <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-ember">
            {errors.terms.message}
          </p>
        )}

        {formError && (
          <p className="border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
            {formError}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create account'} <ArrowRight size={14} />
        </Button>

        <p className="border border-electric/25 bg-electric/[0.06] px-4 py-3 text-[12px] leading-relaxed text-chrome/65">
          Selling on SouqTech? Create your account, then submit a merchant application from your
          dashboard — approved merchants can publish offers and workshop services.
        </p>
      </form>
    </AuthLayout>
  )
}
