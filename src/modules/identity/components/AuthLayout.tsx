import type { ReactNode } from 'react'
import { LogoMark } from '../../../components/shared/LogoMark'

interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
  /** Linha de links abaixo do cartão (ex.: "Não tem conta? Cadastre-se"). */
  footer?: ReactNode
}

/** Moldura comum das telas de login, cadastro e recuperação de senha. */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <main
      className="flex min-h-full items-center justify-center bg-canvas p-4"
      // Brilho do acento bem suave no topo: dá profundidade sem virar "efeito".
      style={{
        backgroundImage:
          'radial-gradient(60% 45% at 50% 0%, color-mix(in srgb, var(--accent) 12%, transparent), transparent)',
      }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <LogoMark className="size-10 text-ring" />
          <h1 className="text-xl font-semibold">{title}</h1>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        <div className="rounded-lg border border-line bg-surface p-5 shadow-lg shadow-black/10">
          {children}
        </div>
        {footer && <p className="mt-4 text-center text-sm text-muted">{footer}</p>}
      </div>
    </main>
  )
}
