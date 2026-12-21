import type { ReactNode } from 'react'
import { cn } from '../../../utils/cn'

interface FormMessageProps {
  tone: 'error' | 'success'
  children: ReactNode
}

/** Mensagem geral de um formulário. Erros usam role="alert" para leitores de tela anunciarem na hora. */
export function FormMessage({ tone, children }: FormMessageProps) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-md border px-3 py-2 text-sm',
        tone === 'error' ? 'border-danger text-danger' : 'border-line text-fg',
      )}
    >
      {children}
    </p>
  )
}
