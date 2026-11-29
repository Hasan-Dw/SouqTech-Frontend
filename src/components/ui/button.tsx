import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export const buttonVariants = cva(
  'group/btn inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-signal disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'bg-electric text-white shadow-[0_0_0_1px_rgba(49,92,255,0.45),0_12px_34px_-14px_rgba(49,92,255,0.95)] hover:bg-[#4b70ff] hover:shadow-[0_0_0_1px_rgba(0,229,255,0.45),0_16px_44px_-14px_rgba(49,92,255,1)]',
        signal:
          'bg-ember text-void shadow-[0_10px_30px_-14px_rgba(255,157,66,0.9)] hover:bg-[#ffb266]',
        ghost:
          'border border-white/20 text-frost hover:border-white/40 hover:bg-white/[0.06]',
        ghostLight:
          'border border-ink/20 text-ink hover:border-ink/40 hover:bg-ink/[0.04]',
        outline:
          'border border-electric/40 text-electric hover:border-electric hover:bg-electric/10',
        bare: 'text-frost hover:text-signal',
      },
      size: {
        sm: 'h-9 px-4 text-[10px]',
        md: 'h-11 px-5',
        lg: 'h-[52px] px-7 text-[11px]',
        icon: 'h-11 w-11 p-0',
        iconSm: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
