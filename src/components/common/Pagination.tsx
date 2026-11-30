import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { cn } from '../../lib/utils'

interface PaginationProps {
  page: number
  totalPages: number
  total?: number
  limit?: number
  onPageChange: (page: number) => void
  onLimitChange?: (limit: number) => void
  limitOptions?: number[]
  isLoading?: boolean
  compact?: boolean
  className?: string
}

function pageRange(page: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1])
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b)
  const result: (number | 'ellipsis')[] = []
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) result.push('ellipsis')
    result.push(sorted[i])
  }
  return result
}

const buttonBase =
  'flex h-9 min-w-9 items-center justify-center border px-2 font-mono text-[11px] transition-colors disabled:pointer-events-none disabled:opacity-35'

export function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
  limitOptions,
  isLoading = false,
  compact = false,
  className,
}: PaginationProps) {
  if (totalPages <= 1 && !onLimitChange) return null

  const go = (next: number) => {
    if (next >= 1 && next <= totalPages && next !== page && !isLoading) onPageChange(next)
  }

  const size = compact ? 'h-7 min-w-7 px-1.5 text-[10px]' : 'h-9 min-w-9 px-2 text-[11px]'

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-wrap items-center gap-3',
        compact ? 'justify-center' : 'justify-between',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {onLimitChange && limit !== undefined && (
          <label className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            Rows
            <select
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              className="h-8 border border-white/12 bg-[#0a1120] px-2 font-mono text-[10px] text-frost outline-none focus:border-signal/60"
              aria-label="Rows per page"
            >
              {(limitOptions ?? [10, 20, 50]).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}
        {!compact && typeof total === 'number' && (
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted/70">
            {total.toLocaleString()} total
          </span>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          {!compact && (
            <button
              type="button"
              onClick={() => go(1)}
              disabled={page <= 1 || isLoading}
              aria-label="First page"
              className={cn(buttonBase, size, 'border-white/12 text-muted hover:border-white/30 hover:text-frost')}
            >
              <ChevronsLeft size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={() => go(page - 1)}
            disabled={page <= 1 || isLoading}
            aria-label="Previous page"
            className={cn(buttonBase, size, 'border-white/12 text-muted hover:border-white/30 hover:text-frost')}
          >
            <ChevronLeft size={14} />
          </button>

          {pageRange(page, totalPages).map((entry, index) =>
            entry === 'ellipsis' ? (
              <span
                key={`ellipsis-${index}`}
                className={cn('flex items-center justify-center font-mono text-muted/60', size)}
                aria-hidden
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => go(entry)}
                disabled={isLoading}
                aria-label={`Page ${entry}`}
                aria-current={entry === page ? 'page' : undefined}
                className={cn(
                  buttonBase,
                  size,
                  entry === page
                    ? 'border-signal/60 bg-signal/10 text-signal'
                    : 'border-white/12 text-chrome/70 hover:border-white/30 hover:text-frost',
                )}
              >
                {entry}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => go(page + 1)}
            disabled={page >= totalPages || isLoading}
            aria-label="Next page"
            className={cn(buttonBase, size, 'border-white/12 text-muted hover:border-white/30 hover:text-frost')}
          >
            <ChevronRight size={14} />
          </button>
          {!compact && (
            <button
              type="button"
              onClick={() => go(totalPages)}
              disabled={page >= totalPages || isLoading}
              aria-label="Last page"
              className={cn(buttonBase, size, 'border-white/12 text-muted hover:border-white/30 hover:text-frost')}
            >
              <ChevronsRight size={14} />
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
