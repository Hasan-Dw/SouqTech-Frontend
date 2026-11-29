import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'motion/react'
import { ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Field } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { authService } from '../lib/services/auth'
import { ApiError } from '../lib/api/client'

const schema = z
  .object({
    password: z.string().min(8, 'At least 8 characters'),
    confirm: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  })

type Values = z.infer<typeof schema>

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const urlToken = params.get('token') ?? ''
  const [token, setToken] = useState(urlToken)
  const [formError, setFormError] = useState<string | null>(null)
  const [show, setShow] = useState(false)
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: Values) => {
    setFormError(null)
    try {
      await authService.resetPassword(token.trim(), values.password)
      setDone(true)
      setTimeout(() => navigate('/login'), 2200)
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Reset failed. The link may have expired.')
    }
  }

  return (
    <AuthLayout
      index="13"
      title="New password"
      subtitle="Choose a new password for your SouqTech account. You'll be signed in automatically on the real API."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-frost"
        >
          <ArrowLeft size={12} /> Back to sign in
        </Link>
      }
    >
      {done ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-6 text-center"
        >
          <CheckCircle2 size={36} className="mx-auto mb-4 text-signal" />
          <h2 className="font-display text-xl text-frost">Password updated.</h2>
          <p className="mt-2 text-[13px] text-muted">Redirecting you to sign in…</p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Reset token" error={undefined} hint="Paste the token from your reset link">
            <Input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Reset token" />
          </Field>
          <Field label="New password" error={errors.password?.message} hint="Minimum 8 characters">
            <span className="relative block">
              <Input
                {...register('password')}
                type={show ? 'text' : 'password'}
                placeholder="••••••••"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-frost"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </Field>
          <Field label="Confirm password" error={errors.confirm?.message}>
            <Input {...register('confirm')} type={show ? 'text' : 'password'} placeholder="••••••••" />
          </Field>
          {formError && (
            <p className="border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
              {formError}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting || !token.trim()}>
            {isSubmitting ? 'Updating…' : 'Update password'}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
