import { ArrowRight, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Avatar } from '../../components/ui/Avatar'
import { useAuth, useAvatarUrl } from '../../modules/identity'
import { useSocial } from '../../modules/social'
import { mockSpaces } from '../mocks/mockData'

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function FriendPreview({ friend }: { friend: ReturnType<typeof useSocial>['friends'][number] }) {
  const avatarUrl = useAvatarUrl(friend.avatar_path)
  const status = friend.presence === 'online' ? 'Online' : friend.presence === 'away' ? 'Ausente' : friend.presence === 'busy' ? 'Ocupado' : 'Offline'
  return (
    <li className="flex items-center gap-2.5">
      <Avatar name={friend.display_name} src={avatarUrl} status={friend.presence} size="sm" />
      <span className="min-w-0 flex-1 truncate text-sm">{friend.display_name}</span>
      <span className="text-xs text-muted">{status}</span>
    </li>
  )
}

/** Home / Your Overview (spec 2.7), agora com dados sociais reais. Spaces seguem como exemplo até a Fase 05. */
export default function HomePage() {
  const { profile, user } = useAuth()
  const social = useSocial(user?.id)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">{profile ? `Olá, ${profile.display_name}` : 'Olá'}</h1>
        <p className="text-sm text-muted">Seu perfil e sua rede de amigos estão conectados ao Ermis.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Amigos">
          {social.loading ? (
            <div className="h-20 animate-pulse rounded-md bg-raised" role="status" aria-label="Carregando amigos" />
          ) : social.error ? (
            <p role="alert" className="text-sm text-danger">{social.error}</p>
          ) : social.friends.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {social.friends.slice(0, 5).map((friend) => <FriendPreview key={friend.friendship_id} friend={friend} />)}
            </ul>
          ) : (
            <div className="flex flex-col items-start gap-2">
              <p className="text-sm text-muted">Sua lista ainda está vazia.</p>
              <Link to="/friends" className="text-sm text-fg underline decoration-line underline-offset-4">Encontre pessoas</Link>
            </div>
          )}
          <div className="mt-4">
            <Link to="/friends" className="inline-flex h-8 items-center gap-2 rounded-md border border-line bg-raised px-3 text-xs font-medium text-fg transition-colors hover:brightness-95">
              <Users className="size-4" /> Abrir Social <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </Card>
        <Card title="Spaces recentes (exemplo)">
          <ul className="flex flex-col gap-2">
            {mockSpaces.map((space) => (
              <li key={space.id} className="text-sm">
                {space.name}
                <span className="ml-2 text-xs text-muted">{space.channels.length} canais</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
