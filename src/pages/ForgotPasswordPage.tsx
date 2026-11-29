import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'motion/react'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Field } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { authService } from '../lib/services/auth'
import { ApiError } from '../lib/api/client'

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
})

type Values = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState('')
  const [devToken, setDevToken] = useState<string | undefined>(undefined)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: Values) => {
    try {
      const result = await authService.forgotPassword(values.email)
      setEmail(values.email)
      setDevToken(result.devToken)
      setSent(true)
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Request failed. Please try again.')
    }
  }

  return (
    <AuthLayout
      index="12"
      title="Reset access"
      subtitle="Enter the email on your account and we'll send a reset link."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-frost"
        >
          <ArrowLeft size={12} /> Back to sign in
        </Link>
      }
    >
      {sent ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-6 text-center"
        >
          <MailCheck size={36} className="mx-auto mb-4 text-signal" />
          <h2 className="font-display text-xl text-frost">Check your inbox.</h2>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
            If an account exists for <span className="text-frost">{email}</span>, a reset link is on
            its way.
          </p>
          {devToken && (
            <p className="mx-auto mt-3 max-w-sm break-all border border-electric/30 bg-electric/[0.06] px-3 py-2 font-mono text-[10px] text-electric">
              Dev mode token: {devToken}
            </p>
          )}
          <Button asChild className="mt-6">
            <Link to={devToken ? `/reset-password?token=${encodeURIComponent(devToken)}` : '/reset-password'}>Continue to reset</Link>
          </Button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Account email" error={errors.email?.message}>
            <Input {...register('email')} type="email" placeholder="you@domain.com" autoComplete="email" />
          </Field>
          {formError && (
            <p className="border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
              {formError}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
