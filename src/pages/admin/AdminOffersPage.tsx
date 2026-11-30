import { useMemo, useState } from 'react'
import { BadgeCheck } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Pagination } from '../../components/common/Pagination'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/common/Form'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminMutations, useAdminOffers } from '../../lib/hooks/useApi'
import { availabilityMeta, cn, formatPrice, toneDot } from '../../lib/utils'
const AVAIL_LABEL: Record<string, string> = {
  available: 'In stock',
  unavailable: 'Out of stock',
}

export function AdminOffersPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'ALL' | 'active' | 'inactive'>('ALL')
  const [page, setPage] = useState(1)
  const { data: result, isLoading, isFetching } = useAdminOffers({
    status: status === 'ALL' ? undefined : status,
    page,
    limit: 20,
  })
  const { updateOffer } = useAdminMutations()
  const offers = useMemo(() => result?.data ?? [], [result])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return offers
    return offers.filter((offer) =>
      [offer.productName, offer.merchantName, offer.id]
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    )
  }, [offers, query])

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Offers"
      subtitle="Every merchant quote in the index"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 11</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Price book</span>
        </div>
        <h1 className="display-md text-frost">
          Offer <em className="serif-accent signal-text">registry.</em>
        </h1>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search offers, merchants, products…"
            className="h-10 max-w-sm"
            aria-label="Search offers"
          />
          <Select
            value={status}
            onChange={(event) => { setStatus(event.target.value as typeof status); setPage(1) }}
            className="h-10 w-44"
          >
            <option value="ALL">Any status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-16" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Product', 'Merchant', 'Price', 'Condition', 'Availability', 'Status', ''].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {filtered.map((offer) => {
                const meta = availabilityMeta[
                  offer.availability === 'available' ? 'IN_STOCK' : 'OUT_OF_STOCK'
                ]
                return (
                  <tr key={offer.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <p className="font-display text-[13px] text-frost">{offer.productName}</p>
                      <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                        {offer.id.slice(-8)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-chrome/75">{offer.merchantName}</td>
                    <td className="px-4 py-3.5 font-mono text-[13px] text-frost">
                      {formatPrice(offer.price)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] capitalize text-chrome/60">
                      {offer.condition}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-chrome/70">
                        <span className={cn('h-1 w-1 rounded-full', toneDot[meta.tone])} />
                        {AVAIL_LABEL[offer.availability] ?? offer.availability}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={offer.status === 'active' ? 'signal' : 'muted'}>
                        {offer.status === 'active' && <BadgeCheck size={9} />}
                        {offer.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={updateOffer.isPending}
                        onClick={() =>
                          updateOffer.mutate({
                            id: offer.id,
                            status: offer.status === 'active' ? 'inactive' : 'active',
                          })
                        }
                      >
                        {offer.status === 'active' ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination
        className="mt-4"
        page={result?.page ?? page}
        totalPages={result?.totalPages ?? 1}
        total={result?.total}
        limit={result?.limit ?? 20}
        isLoading={isFetching}
        onPageChange={setPage}
      />
      <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
        {filtered.length} offers{result ? ` of ${result.total}` : ''} · moderation changes are audited
      </p>
    </DashboardShell>
  )
}
