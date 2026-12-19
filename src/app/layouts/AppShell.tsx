import { PanelRight } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Outlet } from 'react-router'
import { ContextSidebar } from '../../components/navigation/ContextSidebar'
import { GlobalNav } from '../../components/navigation/GlobalNav'
import { Skeleton } from '../../components/ui/Skeleton'
import { IconButton } from '../../components/ui/IconButton'

/**
 * Estrutura base do app (spec 2.5): navegação global, sidebar contextual,
 * área principal e painel contextual recolhível.
 */
export function AppShell() {
  const [panelOpen, setPanelOpen] = useState(true)

  return (
    <div className="flex h-full flex-col bg-canvas md:flex-row">
      <GlobalNav />
      <ContextSidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="hidden h-12 shrink-0 items-center justify-end border-b border-line px-3 lg:flex">
          <IconButton
            aria-label={panelOpen ? 'Recolher painel de detalhes' : 'Abrir painel de detalhes'}
            aria-pressed={panelOpen}
            aria-controls="context-panel"
            icon={<PanelRight />}
            onClick={() => setPanelOpen((open) => !open)}
            className="hidden lg:inline-flex"
          />
        </header>
        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 flex-1 overflow-y-auto">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
          {panelOpen && (
            <aside
              id="context-panel"
              aria-label="Painel de detalhes"
              className="hidden w-72 shrink-0 overflow-y-auto border-l border-line bg-surface p-4 lg:block"
            >
              <h2 className="text-sm font-semibold">Detalhes</h2>
              <p className="mt-2 text-sm text-muted">
                Aqui aparecerão perfil, participantes e informações da conversa ou do Space
                selecionado.
              </p>
            </aside>
          )}
        </div>
      </main>
    </div>
  )
}

function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-6" role="status" aria-label="Carregando">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-24 w-full max-w-xl" />
      <Skeleton className="h-24 w-full max-w-xl" />
    </div>
  )
}
