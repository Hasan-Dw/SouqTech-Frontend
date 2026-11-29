import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Skeleton } from '../../components/common/Primitives'
import { Input } from '../../components/ui/input'
import { adminNav } from './nav'
import { useAdminMutations, useAdminProducts } from '../../lib/hooks/useApi'
import { availabilityMeta, categoryLabel, cn, formatPrice, toneDot } from '../../lib/utils'

export function AdminProductsPage() {
  const { data: page, isLoading } = useAdminProducts({ limit: 100 })
  const { updateProduct } = useAdminMutations()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'inactive'>('ALL')

  const products = useMemo(() => {
    const list = page?.data ?? []
    const normalized = query.trim().toLowerCase()
    return list.filter((product) => {
      const active = product.isActive !== false
      if (statusFilter === 'active' && !active) return false
      if (statusFilter === 'inactive' && active) return false
      if (!normalized) return true
      return [product.name, product.brand, product.category, product.catalogCode]
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    })
  }, [page, query, statusFilter])

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Products"
      subtitle="Catalog moderation"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 06</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Catalog</span>
        </div>
        <h1 className="display-md text-frost">
          Product <em className="serif-accent signal-text">moderation.</em>
        </h1>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products…"
            className="h-10 max-w-xs"
            aria-label="Search products"
          />
          <div className="flex gap-2">
            {(['ALL', 'active', 'inactive'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  statusFilter === status
                    ? 'border-signal/50 bg-signal/10 text-signal'
                    : 'border-white/12 text-muted hover:text-frost'
                }`}
              >
                {status} ·{' '}
                {status === 'ALL'
                  ? (page?.total ?? 0)
                  : status === 'active'
                    ? (page?.data ?? []).filter((p) => p.isActive !== false).length
                    : (page?.data ?? []).filter((p) => p.isActive === false).length}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-16" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Product', 'Category', 'Brand', 'From', 'Availability', 'Status', ''].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {products.map((product) => {
                const meta = availabilityMeta[product.availability]
                const active = product.isActive !== false
                return (
                  <tr key={product.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt="" className="h-10 w-14 border border-white/10 object-cover" />
                        <div className="min-w-0">
                          <Link
                            to={`/products/${product.slug}`}
                            className="block truncate font-display text-[13px] text-frost hover:text-signal"
                          >
                            {product.name}
                          </Link>
                          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                            {product.catalogCode}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-chrome/70">
                      {categoryLabel(product.category)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-chrome/70">{product.brand}</td>
                    <td className="px-4 py-3.5 font-mono text-[13px] text-frost">{formatPrice(product.priceFrom)}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-chrome/70">
                        <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} /> {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={active ? 'signal' : 'muted'}>{active ? 'Active' : 'Hidden'}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={updateProduct.isPending}
                        onClick={() => updateProduct.mutate({ id: product.id, patch: { isActive: !active } })}
                      >
                        {active ? 'Hide' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {updateProduct.isError && (
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
          {updateProduct.error instanceof Error ? updateProduct.error.message : 'Update failed'}
        </p>
      )}
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        {products.length} products · hiding removes them from the public catalog · changes are audited
      </p>
    </DashboardShell>
  )
}
