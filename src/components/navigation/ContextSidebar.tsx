import { Hash, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { mockSpaces } from '../../app/mocks/mockData'
import { cn } from '../../utils/cn'

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">
      {children}
    </h2>
  )
}

function SidebarLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2 rounded-md px-2 py-2 text-sm text-muted transition-colors hover:bg-raised hover:text-fg',
          isActive && 'bg-raised text-fg',
        )
      }
    >
      {children}
    </NavLink>
  )
}

/** Sidebar contextual: mantém navegação útil sem apresentar amizades ou conversas fictícias. */
export function ContextSidebar() {
  const { pathname } = useLocation()
  const section = pathname.startsWith('/spaces')
    ? 'spaces'
    : pathname.startsWith('/messages')
      ? 'messages'
      : pathname.startsWith('/friends')
        ? 'social'
        : 'home'

  return (
    <aside
      aria-label="Menu contextual"
      className="hidden w-60 shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-surface p-2 md:flex"
    >
      {section === 'home' && (
        <>
          <SectionTitle>Seu espaço</SectionTitle>
          <SidebarLink to="/friends"><Users className="size-4" /> Encontrar amigos</SidebarLink>
        </>
      )}
      {section === 'social' && (
        <>
          <SectionTitle>Social</SectionTitle>
          <SidebarLink to="/friends"><Users className="size-4" /> Amigos e solicitações</SidebarLink>
        </>
      )}
      {section === 'messages' && (
        <>
          <SectionTitle>Mensagens</SectionTitle>
          <p className="px-2 py-2 text-xs text-muted">As conversas chegam na Fase 04.</p>
          <SidebarLink to="/friends"><Users className="size-4" /> Encontrar amigos</SidebarLink>
        </>
      )}
      {section === 'spaces' && (
        <>
          <SectionTitle>Seus Spaces (exemplo)</SectionTitle>
          {mockSpaces.map((space) => (
            <div key={space.id} className="mb-2">
              <p className="px-2 py-1 text-sm font-medium">{space.name}</p>
              <ul>
                {space.channels.map((channel) => (
                  <li key={channel} className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted">
                    <Hash className="size-4" aria-hidden="true" />
                    {channel}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
    </aside>
  )
}
