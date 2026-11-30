import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck } from 'lucide-react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Pagination } from '../../components/common/Pagination'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminMerchants, useAdminMutations } from '../../lib/hooks/useApi'
import type { MerchantStatus } from '../../types'

const STATUS_TONE: Record<string, 'signal' | 'ember' | 'muted' | 'electric'> = {
  APPROVED: 'signal',
  PENDING: 'electric',
  REJECTED: 'muted',
  SUSPENDED: 'ember',
}

export function AdminMerchantsPage() {
  const [statusFilter, setStatusFilter] = useState<MerchantStatus | 'ALL'>('ALL')
  const [page, setPage] = useState(1)
  const { data: result, isLoading, isFetching } = useAdminMerchants({
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    page,
    limit: 20,
  })
  const { setMerchantStatus } = useAdminMutations()
  const merchants = result?.data ?? []

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Merchants"
      subtitle="Storefronts and their approval status"
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'] as const).map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => { setStatusFilter(entry); setPage(1) }}
            className={`border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
              statusFilter === entry
                ? 'border-signal/50 bg-signal/10 text-signal'
                : 'border-white/12 text-muted hover:border-white/30 hover:text-frost'
            }`}
          >
            {entry === 'ALL' ? 'All' : entry.charAt(0) + entry.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-16" />
          ))}
        </div>
      ) : merchants.length === 0 ? (
        <p className="border border-dashed border-white/15 px-5 py-10 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          No merchants in this state.
        </p>
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['Merchant', 'City', 'Type', 'Offers', 'Status', 'Actions'].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {merchants.map((merchant) => {
                const status = merchant.status ?? 'PENDING'
                return (
                  <tr key={merchant.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-signal/25 bg-signal/[0.07] font-display text-[12px] text-signal">
                          {merchant.monogram}
                        </div>
                        <div>
                          <Link
                            to={`/merchants/${merchant.slug}`}
                            className="font-display text-[14px] text-frost hover:text-signal"
                          >
                            {merchant.name}
                          </Link>
                          <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                            since {merchant.since} · {merchant.district ?? merchant.city}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-chrome/75">{merchant.city}</td>
                    <td className="px-4 py-3.5 font-mono text-[12px] capitalize text-chrome/75">
                      {merchant.type}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[13px] text-frost">
                      {merchant.activeOfferCount ?? 0}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={STATUS_TONE[status] ?? 'muted'}>
                        {status === 'APPROVED' && <BadgeCheck size={10} />}
                        {status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {status !== 'APPROVED' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={setMerchantStatus.isPending}
                            onClick={() =>
                              setMerchantStatus.mutate({
                                id: merchant.id,
                                status: 'APPROVED' as MerchantStatus,
                              })
                            }
                          >
                            Approve
                          </Button>
                        )}
                        {status === 'APPROVED' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={setMerchantStatus.isPending}
                            onClick={() =>
                              setMerchantStatus.mutate({
                                id: merchant.id,
                                status: 'SUSPENDED' as MerchantStatus,
                              })
                            }
                          >
                            Suspend
                          </Button>
                        )}
                        {status === 'SUSPENDED' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={setMerchantStatus.isPending}
                            onClick={() =>
                              setMerchantStatus.mutate({
                                id: merchant.id,
                                status: 'APPROVED' as MerchantStatus,
                              })
                            }
                          >
                            Reinstate
                          </Button>
                        )}
                        {status !== 'REJECTED' && status !== 'PENDING' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={setMerchantStatus.isPending}
                            onClick={() =>
                              setMerchantStatus.mutate({
                                id: merchant.id,
                                status: 'REJECTED' as MerchantStatus,
                              })
                            }
                          >
                            Reject
                          </Button>
                        )}
                      </div>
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
      {setMerchantStatus.isError && (
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
          {setMerchantStatus.error instanceof Error ? setMerchantStatus.error.message : 'Update failed'}
        </p>
      )}
    </DashboardShell>
  )
}
