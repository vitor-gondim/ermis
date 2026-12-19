import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../utils/cn'

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Obrigatório: botão só com ícone precisa de um nome para leitores de tela. */
  'aria-label': string
  icon: ReactNode
  size?: 'sm' | 'md'
}

export function IconButton({
  icon,
  size = 'md',
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      title={props['aria-label']}
      className={cn(
        'inline-flex items-center justify-center rounded-md text-muted',
        'transition-colors duration-(--duration-fast) hover:bg-raised hover:text-fg',
        'aria-pressed:bg-raised aria-pressed:text-fg',
        'disabled:cursor-not-allowed disabled:opacity-50',
        size === 'md' ? 'size-9' : 'size-8',
        className,
      )}
      {...props}
    >
      <span className="size-5 [&>svg]:size-5" aria-hidden="true">
        {icon}
      </span>
    </button>
  )
}
