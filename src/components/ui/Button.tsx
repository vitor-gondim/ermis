import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  /** Mostra um spinner e bloqueia cliques enquanto uma ação está em andamento. */
  loading?: boolean
}

const variants: Record<Variant, string> = {
  // O anel fino dá contorno ao botão também no tema claro, onde o acento é próximo do fundo.
  primary:
    'bg-accent text-on-accent shadow-sm ring-1 ring-inset ring-black/10 hover:brightness-95 active:brightness-90',
  secondary: 'bg-raised text-fg hover:brightness-95 active:brightness-90 border border-line',
  ghost: 'bg-transparent text-fg hover:bg-raised',
  danger: 'bg-danger text-canvas hover:brightness-95 active:brightness-90',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium',
        'transition-[filter,background-color,transform] duration-(--duration-fast)',
        'active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
