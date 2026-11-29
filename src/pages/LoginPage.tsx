import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Field } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { useAuthStore, roleHome } from '../store/useAuthStore'
import { ApiError } from '../lib/api/client'

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type Values = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: Values) => {
    setFormError(null)
    try {
      const user = await login(values.email, values.password)
      navigate(roleHome(user.role))
    } catch (error) {
      setFormError(
        error instanceof ApiError && error.status === 401
          ? 'Invalid email or password.'
          : error instanceof ApiError
            ? error.message
            : 'Sign-in failed. Please try again.',
      )
    }
  }

  return (
    <AuthLayout
      index="09"
      title="Welcome back"
      subtitle="Sign in to pick up your favourites, comparisons and price alerts — or step into a merchant or admin console."
      footer={
        <p className="text-[13px] text-chrome/55">
          New to SouqTech?{' '}
          <Link to="/register" className="text-signal hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field label="Email" error={errors.email?.message}>
          <Input {...register('email')} type="email" placeholder="you@domain.com" autoComplete="email" />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <span className="relative block">
            <Input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-frost"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </span>
        </Field>

        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            Members only
          </span>
          <Link
            to="/forgot-password"
            className="font-mono text-[10px] uppercase tracking-[0.1em] text-signal hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {formError && (
          <p className="border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
            {formError}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={14} />
        </Button>
      </form>
    </AuthLayout>
  )
}
