import type { CompatibilityStatus } from '../../types'
import { compatibilityMeta, toneClasses, toneDot } from '../../lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

export function StatusPill({ status }: { status: CompatibilityStatus }) {
  const meta = compatibilityMeta[status]
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={`inline-flex cursor-help items-center gap-1.5 border px-2.5 py-1 font-mono text-[9px] font-medium uppercase leading-none tracking-[0.12em] ${toneClasses[meta.tone]}`}
          tabIndex={0}
        >
          <span className={`h-1 w-1 rounded-full ${toneDot[meta.tone]}`} />
          {meta.label}
        </span>
      </TooltipTrigger>
      <TooltipContent>{meta.description}</TooltipContent>
    </Tooltip>
  )
}
