import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

/** Bloco de carregamento. Defina tamanho e formato com className (ex.: "h-4 w-32"). */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-raised', className)}
      {...props}
    />
  )
}
