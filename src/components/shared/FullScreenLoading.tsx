import { Loader2 } from 'lucide-react'

/** Tela de carregamento de página inteira (ex.: enquanto descobrimos se há sessão). */
export function FullScreenLoading() {
  return (
    <div role="status" aria-label="Carregando" className="flex h-full items-center justify-center">
      <Loader2 className="size-6 animate-spin text-muted" aria-hidden="true" />
    </div>
  )
}
