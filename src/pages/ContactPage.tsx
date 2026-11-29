import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'motion/react'
import { CheckCircle2, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react'
import { PageHero } from '../components/common/PageHero'
import { Reveal } from '../components/common/SectionHeader'
import { Field } from '../components/common/Form'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Select } from '../components/common/Form'
import { reportsService } from '../lib/services/admin'
import { ApiError } from '../lib/api/client'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  topic: z.enum(['GENERAL', 'MERCHANT', 'WORKSHOP', 'REPORT', 'PRESS'], {
    message: 'Pick a topic',
  }),
  message: z.string().min(10, 'Tell us a little more (10+ characters)'),
})

type Values = z.infer<typeof schema>

const channels = [
  { icon: Mail, label: 'Email', value: 'hello@souqtech.sy', copy: 'Best for partnerships and press.' },
  { icon: Phone, label: 'Phone', value: '+963 11 000 0000', copy: 'Weekdays 09:00–17:00 Damascus time.' },
  { icon: MapPin, label: 'Office', value: 'Damascus · Syria', copy: 'Remote-first; the souq is everywhere.' },
]

const topics = [
  { value: 'GENERAL', label: 'General question' },
  { value: 'MERCHANT', label: 'Selling on SouqTech' },
  { value: 'WORKSHOP', label: 'Workshop partnership' },
  { value: 'REPORT', label: 'Report a listing' },
  { value: 'PRESS', label: 'Press & media' },
]

export function ContactPage() {
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (values: Values) => {
    setError(null)
    try {
      await reportsService.submit({
        type: 'other',
        entityType: 'contact',
        entityId: 'general',
        subject: values.topic,
        detail: `From ${values.name} <${values.email}>

${values.message}`,
      })
      setSent(true)
      reset()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send your message. Please try again.')
    }
  }

  return (
    <>
      <PageHero
        index="08"
        label="Contact"
        title={
          <>
            Talk to the <em className="serif-accent signal-text">souq.</em>
          </>
        }
        description="Questions, partnerships, or a price that no longer matches the shelf — the right person reads every message."
      />

      <section className="section-void pb-24 pt-14">
        <div className="container-st">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              {channels.map((channel, index) => (
                <Reveal key={channel.label} delay={index * 0.06}>
                  <div className="flex items-start gap-4 border border-white/10 bg-[#0a1120]/70 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-signal/25 bg-signal/[0.07]">
                      <channel.icon size={16} className="text-signal" />
                    </div>
                    <div>
                      <div className="eyebrow text-muted">{channel.label}</div>
                      <div className="mt-1 font-display text-[15px] text-frost">{channel.value}</div>
                      <p className="mt-1 text-[12px] text-chrome/50">{channel.copy}</p>
                    </div>
                  </div>
                </Reveal>
              ))}

              <Reveal delay={0.2}>
                <div className="border border-ember/20 bg-ember/[0.04] p-5">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={14} className="text-ember" />
                    <span className="eyebrow text-ember">Spot something wrong?</span>
                  </div>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-chrome/60">
                    Choose <span className="text-frost">Report a listing</span> above — price
                    mismatches and suspect stock get priority review.
                  </p>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.1} className="lg:col-span-8">
              <div className="border border-white/10 bg-[#0a1120]/80 p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="eyebrow text-muted">Send a message</span>
                  <span className="micro text-muted/60">delivered to the SouqTech team</span>
                </div>

                {sent ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                  >
                    <CheckCircle2 size={36} className="mb-4 text-signal" />
                    <h3 className="display-md text-frost">Message received.</h3>
                    <p className="mt-2 max-w-sm text-[13px] text-muted">
                      Your message was delivered to the SouqTech team — expect a reply at the
                      email you provided.
                    </p>
                    <Button
                      variant="ghost"
                      className="mt-6"
                      onClick={() => setSent(false)}
                    >
                      Send another
                    </Button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
                    <Field label="Name" error={errors.name?.message}>
                      <Input {...register('name')} placeholder="Your name" autoComplete="name" />
                    </Field>
                    <Field label="Email" error={errors.email?.message}>
                      <Input {...register('email')} type="email" placeholder="you@domain.com" autoComplete="email" />
                    </Field>
                    <Field label="Topic" error={errors.topic?.message} className="sm:col-span-2">
                      <Select {...register('topic')}>
                        {topics.map((topic) => (
                          <option key={topic.value} value={topic.value}>
                            {topic.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Message" error={errors.message?.message} className="sm:col-span-2">
                      <textarea
                        {...register('message')}
                        rows={6}
                        placeholder="What's on your mind?"
                        className="w-full resize-y border border-white/15 bg-white/[0.03] px-4 py-3 font-mono text-[12px] tracking-[0.02em] text-frost outline-none transition-colors placeholder:text-muted/70 focus:border-signal/70"
                      />
                    </Field>
                    {error && (
                      <p className="sm:col-span-2 border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
                        {error}
                      </p>
                    )}
                    <div className="sm:col-span-2">
                      <Button type="submit" disabled={isSubmitting}>
                        <Send size={14} /> {isSubmitting ? 'Sending…' : 'Send message'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
