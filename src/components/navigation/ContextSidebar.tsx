import { Hash } from 'lucide-react'
import { useLocation } from 'react-router'
import { mockFriends, mockSpaces } from '../../app/mocks/mockData'
import { Avatar } from '../ui/Avatar'

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">
      {children}
    </h2>
  )
}

/** Sidebar contextual (spec 2.5, área 2). O conteúdo muda conforme a seção atual. */
export function ContextSidebar() {
  const { pathname } = useLocation()
  const section = pathname.startsWith('/spaces')
    ? 'spaces'
    : pathname.startsWith('/messages')
      ? 'messages'
      : 'home'

  return (
    <aside
      aria-label="Menu contextual"
      className="hidden w-60 shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-surface p-2 md:flex"
    >
      {section === 'home' && (
        <>
          <SectionTitle>Amigos</SectionTitle>
          <FriendList />
        </>
      )}

      {section === 'messages' && (
        <>
          <SectionTitle>Conversas (exemplo)</SectionTitle>
          <FriendList />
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
                  <li
                    key={channel}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted"
                  >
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

function FriendList() {
  return (
    <ul>
      {mockFriends.map((friend) => (
        <li key={friend.id} className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
          <Avatar name={friend.name} status={friend.status} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm">{friend.name}</p>
            {friend.activity && <p className="truncate text-xs text-muted">{friend.activity}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}
