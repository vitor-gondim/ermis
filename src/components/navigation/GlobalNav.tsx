import { House, LayoutGrid, LogOut, MessageCircle, Moon, Sun, Users } from 'lucide-react'
import { NavLink } from 'react-router'
import { useTheme } from '../../app/providers/ThemeProvider'
import { signOut, useAuth, useAvatarUrl } from '../../modules/identity'
import { cn } from '../../utils/cn'
import { LogoMark } from '../shared/LogoMark'
import { Avatar } from '../ui/Avatar'
import { IconButton } from '../ui/IconButton'

const items = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/friends', label: 'Amigos', icon: Users, end: false },
  { to: '/messages', label: 'Messages', icon: MessageCircle, end: false },
  { to: '/spaces', label: 'Spaces', icon: LayoutGrid, end: false },
]

export function GlobalNav() {
  const { theme, toggleTheme } = useTheme()
  const { user, profile } = useAuth()
  const displayName = profile?.display_name ?? user?.email ?? '?'
  const avatarUrl = useAvatarUrl(profile?.avatar_path)

  return (
    <nav
      aria-label="Navegação principal"
      className={cn(
        'flex shrink-0 items-center gap-1 border-line bg-surface p-2',
        'order-last w-full justify-around border-t',
        'md:order-first md:w-16 md:flex-col md:justify-start md:gap-2 md:border-t-0 md:border-r md:py-3',
      )}
    >
      <LogoMark className="hidden size-8 text-ring md:mb-2 md:block" />
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          aria-label={label}
          title={label}
          className={({ isActive }) =>
            cn(
              'relative flex size-10 items-center justify-center rounded-lg text-muted',
              'transition-colors duration-(--duration-fast) hover:bg-raised hover:text-fg',
              isActive &&
                'bg-raised text-fg md:before:absolute md:before:top-2.5 md:before:bottom-2.5 md:before:-left-2 md:before:w-[3px] md:before:rounded-full md:before:bg-ring',
            )
          }
        >
          <Icon className="size-5" aria-hidden="true" />
        </NavLink>
      ))}
      <div className="flex items-center gap-2 md:mt-auto md:flex-col">
        <IconButton
          aria-label={theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
          icon={theme === 'dark' ? <Sun /> : <Moon />}
          onClick={toggleTheme}
        />
        <NavLink
          to="/settings"
          aria-label="Configurações"
          title={profile ? `${profile.display_name} (@${profile.username})` : displayName}
          className="rounded-full"
        >
          <Avatar name={displayName} src={avatarUrl} size="sm" />
        </NavLink>
        <IconButton aria-label="Sair" icon={<LogOut />} onClick={() => void signOut()} />
      </div>
    </nav>
  )
}
