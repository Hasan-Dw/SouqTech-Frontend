import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Field, Select } from '../../components/common/Form'
import { Input } from '../../components/ui/input'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminMutations } from '../../lib/hooks/useApi'
import { useCategories } from '../../lib/hooks/useCatalog'
import { ApiError } from '../../lib/api/client'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  nameAr: z.string().optional(),
  slug: z
    .string()
    .min(2, 'Slug is required')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase kebab-case only'),
  parentId: z.string().optional(),
})

type Values = z.infer<typeof schema>

export function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useCategories()
  const { createCategory } = useAdminMutations()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: Values) => {
    setError(null)
    try {
      await createCategory.mutateAsync({
        name: values.name,
        nameAr: values.nameAr || undefined,
        slug: values.slug,
        parentId: values.parentId || undefined,
      })
      reset()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create category.')
    }
  }

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Categories"
      subtitle="Catalog taxonomy"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 07</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Taxonomy</span>
        </div>
        <h1 className="display-md text-frost">
          Category <em className="serif-accent signal-text">index.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          Top-level shelves of the marketplace. The comparison group decides which products can be
          compared side by side.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mb-10 grid max-w-3xl gap-4 border border-white/10 bg-[#0a1120]/80 p-5 sm:grid-cols-2"
      >
        <Field label="Name" error={errors.name?.message}>
          <Input {...register('name')} placeholder="Graphics Cards" />
        </Field>
        <Field label="Name (Arabic, optional)" error={errors.nameAr?.message}>
          <Input {...register('nameAr')} placeholder="بطاقات رسومية" />
        </Field>
        <Field label="Slug" error={errors.slug?.message} hint="lowercase-kebab-case">
          <Input {...register('slug')} placeholder="graphics-cards" />
        </Field>
        <Field label="Parent category (optional)" error={errors.parentId?.message}>
          <Select {...register('parentId')}>
            <option value="">— top level —</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        {error && (
          <p className="sm:col-span-2 border border-ember/30 bg-ember/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
            {error}
          </p>
        )}
        <div className="sm:col-span-2">
          <Button type="submit" disabled={isSubmitting || createCategory.isPending}>
            {createCategory.isPending ? 'Creating…' : 'Add category'}
          </Button>
        </div>
      </form>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => (
            <div key={category.slug} className="border border-white/10 bg-[#0a1120]/70 p-5">
              <div className="mb-3 flex items-start justify-between">
                <span className="mono text-[10px] text-signal/80">{category.code}</span>
                <Badge tone="signal">Live</Badge>
              </div>
              <div className="relative mb-3 aspect-[16/9] overflow-hidden border border-white/10">
                <img
                  src={category.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="font-display text-[15px] font-medium text-frost">{category.name}</h3>
              {category.nameAr && (
                <p className="mt-0.5 font-mono text-[10px] text-muted" dir="rtl">
                  {category.nameAr}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                <span className="font-mono text-[10px] text-muted">
                  {category.count ?? category.productCount ?? 0} products
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted/60">
                  group: {category.comparisonGroup ?? category.slug}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        {categories.length} categories · taxonomy changes are audited
      </p>
    </DashboardShell>
  )
}
