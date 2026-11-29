import { useMemo } from 'react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminProducts } from '../../lib/hooks/useApi'

export function AdminBrandsPage() {
  const { data: page, isLoading } = useAdminProducts({ limit: 100 })

  const brands = useMemo(() => {
    const map = new Map<string, number>()
    for (const product of page?.data ?? []) {
      map.set(product.brand, (map.get(product.brand) ?? 0) + 1)
    }
    return Array.from(map.entries())
      .map(([name, products]) => ({ name, products }))
      .sort((a, b) => b.products - a.products)
  }, [page])

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Brands"
      subtitle="Manufacturers in the catalog"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 08</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Manufacturers</span>
        </div>
        <h1 className="display-md text-frost">
          Brand <em className="serif-accent signal-text">registry.</em>
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14px] text-chrome/55">
          Brands are derived from the canonical product catalog — there is no separate brand entity.
          Manage products to change brand coverage.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[480px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Brand', 'Products', 'Status'].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {brands.map((brand) => (
                <tr key={brand.name} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center border border-white/15 bg-white/[0.04] font-display text-[11px] text-signal">
                        {brand.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-display text-[14px] text-frost">{brand.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[13px] text-frost">{brand.products}</td>
                  <td className="px-4 py-3.5">
                    <Badge tone="signal">Listed</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        {brands.length} brands · counts are catalog-derived
      </p>
    </DashboardShell>
  )
}
