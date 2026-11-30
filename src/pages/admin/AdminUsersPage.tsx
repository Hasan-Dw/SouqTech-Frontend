import { useMemo, useState } from 'react'
import { DashboardShell } from '../../components/dashboard/DashboardShell'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/common/Form'
import { Pagination } from '../../components/common/Pagination'
import { Skeleton } from '../../components/common/Primitives'
import { adminNav } from './nav'
import { useAdminMutations, useAdminUsers } from '../../lib/hooks/useApi'
import { useDebouncedValue } from '../../lib/hooks/useDebouncedValue'

const ROLE_TONE: Record<string, 'signal' | 'electric' | 'ember' | 'muted'> = {
  customer: 'muted',
  merchant: 'signal',
  admin: 'ember',
}

export function AdminUsersPage() {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<string>('ALL')
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)
  const { data: result, isLoading, isFetching } = useAdminUsers({
    q: debouncedQuery || undefined,
    role: role === 'ALL' ? undefined : role,
    page,
    limit: 20,
  })
  const { updateUser } = useAdminMutations()
  const users = useMemo(() => result?.data ?? [], [result])

  const byRole = useMemo(() => {
    return users.reduce<Record<string, number>>((acc, user) => {
      acc[user.role] = (acc[user.role] ?? 0) + 1
      return acc
    }, {})
  }, [users])

  return (
    <DashboardShell
      nav={adminNav}
      eyebrow="Admin console"
      title="Users"
      subtitle="Accounts across all roles"
    >
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <span className="mono text-[11px] text-signal">ADM / 12</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="eyebrow text-muted">Accounts</span>
        </div>
        <h1 className="display-md text-frost">
          User <em className="serif-accent signal-text">registry.</em>
        </h1>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1) }}
            placeholder="Search name or email…"
            className="h-10 max-w-xs"
            aria-label="Search users"
          />
          <Select
            value={role}
            onChange={(event) => { setRole(event.target.value); setPage(1) }}
            className="h-10 w-40"
          >
            <option value="ALL">All roles</option>
            <option value="customer">Customer</option>
            <option value="merchant">Merchant</option>
            <option value="admin">Admin</option>
          </Select>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {(['customer', 'merchant', 'admin'] as const).map((entry) => (
          <Badge key={entry} tone={ROLE_TONE[entry]}>
            {entry} · {byRole[entry] ?? 0}
          </Badge>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border border-white/10 bg-[#0a1120]/60">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10">
                {['User', 'Role', 'City', 'Joined', 'Status', 'Actions'].map((head) => (
                  <th key={head} className="px-4 py-3.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-muted">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {users.map((user) => (
                <tr key={user.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center border border-white/15 bg-white/[0.04] font-display text-[11px] text-signal">
                        {(user.fullName ?? user.email).slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-display text-[13px] text-frost">
                          {user.fullName ?? user.email}
                        </p>
                        <p className="font-mono text-[10px] text-muted">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={ROLE_TONE[user.role] ?? 'muted'}>{user.role}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-chrome/70">{user.city ?? '—'}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-chrome/60">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={user.status === 'active' ? 'signal' : 'ember'}>{user.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={updateUser.isPending}
                      onClick={() =>
                        updateUser.mutate({
                          id: user.id,
                          patch: {
                            status: user.status === 'active' ? 'suspended' : 'active',
                          },
                        })
                      }
                    >
                      {user.status === 'active' ? 'Suspend' : 'Reactivate'}
                    </Button>
                  </td>
                </tr>
              ))}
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
        {users.length} accounts{result ? ` of ${result.total}` : ''} · role changes restricted to admins
      </p>
    </DashboardShell>
  )
}
