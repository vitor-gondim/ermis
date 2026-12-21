import { useEffect, useState, type ReactNode } from 'react'
import { Ban, Check, Search, UserMinus, UserPlus, Users, X } from 'lucide-react'
import { Avatar } from '../../../components/ui/Avatar'
import { Button } from '../../../components/ui/Button'
import { EmptyState } from '../../../components/shared/EmptyState'
import { Input } from '../../../components/ui/Input'
import { useAuth } from '../../identity'
import { useAvatarUrl } from '../../identity/hooks/useAvatarUrl'
import { useSocial } from '../hooks/useSocial'
import type { SocialBlock, SocialFriend } from '../types'

type Tab = 'friends' | 'requests' | 'discover' | 'blocked'

function UserAvatar({ name, path, status }: { name: string; path: string | null; status?: SocialFriend['presence'] }) {
  const url = useAvatarUrl(path)
  return <Avatar name={name} src={url} status={status} size="md" />
}

function PersonLine({ children, name, username, avatarPath, status, detail }: {
  children: ReactNode
  name: string
  username: string
  avatarPath?: string | null
  status?: SocialFriend['presence']
  detail?: string
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-line bg-surface p-3">
      <UserAvatar name={name} path={avatarPath ?? null} status={status} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="truncate text-xs text-muted">@{username}{detail ? ` · ${detail}` : ''}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">{children}</div>
    </div>
  )
}

function PresenceLabel({ status }: { status: SocialFriend['presence'] }) {
  const labels = { online: 'Online', away: 'Ausente', busy: 'Ocupado', offline: 'Offline' }
  return <span className="text-xs text-muted">{labels[status]}</span>
}

export default function SocialPage() {
  const { user } = useAuth()
  const social = useSocial(user?.id)
  const [tab, setTab] = useState<Tab>('friends')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const value = query.trim()
    if (value.length < 3) { void social.search(value); return }
    const timer = window.setTimeout(() => void social.search(value), 250)
    return () => window.clearTimeout(timer)
  }, [query, social.search])

  if (!user) return null

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'friends', label: 'Amigos', count: social.friends.length },
    { id: 'requests', label: 'Solicitações', count: social.requests.length },
    { id: 'discover', label: 'Adicionar amigos' },
    { id: 'blocked', label: 'Bloqueados', count: social.blocks.length },
  ]

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-5 sm:p-6">
      <header>
        <p className="text-xs font-medium tracking-[0.14em] text-muted uppercase">Social</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Pessoas</h1>
        <p className="mt-1 text-sm text-muted">Encontre pessoas, construa sua rede e veja quem está disponível.</p>
      </header>
      <div className="flex flex-wrap gap-1 border-b border-line" role="tablist" aria-label="Seções sociais">
        {tabs.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)}
            className={`rounded-t-md border-b-2 px-3 py-2 text-sm transition-colors ${tab === item.id ? 'border-ring text-fg' : 'border-transparent text-muted hover:text-fg'}`}>
            {item.label}{item.count !== undefined && <span className="ml-1.5 text-xs text-muted">{item.count}</span>}
          </button>
        ))}
      </div>
      {social.error && <p role="alert" className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">{social.error}</p>}

      {tab === 'friends' && (
        <section className="flex flex-col gap-3" aria-label="Lista de amigos">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Seus amigos</h2>
            <Button size="sm" variant="secondary" onClick={() => setTab('discover')}><UserPlus className="size-4" /> Adicionar</Button>
          </div>
          {social.loading ? <LoadingRows /> : social.friends.length === 0 ? (
            <EmptyState icon={<Users />} title="Sua lista começa aqui" description="Adicione pessoas pelo username para começar a construir sua rede no Ermis." />
          ) : social.friends.map((friend) => (
            <PersonLine key={friend.friendship_id} name={friend.display_name} username={friend.username} avatarPath={friend.avatar_path} status={friend.presence}>
              <PresenceLabel status={friend.presence} />
              <Button size="sm" variant="ghost" disabled={social.busyId === friend.friendship_id} aria-label={`Remover ${friend.display_name} dos amigos`} onClick={() => void social.actions.remove(friend)}><UserMinus className="size-4" /></Button>
              <Button size="sm" variant="ghost" disabled={social.busyId === friend.user_id} aria-label={`Bloquear ${friend.display_name}`} onClick={() => void social.actions.block(friend.user_id)}><Ban className="size-4" /></Button>
            </PersonLine>
          ))}
        </section>
      )}

      {tab === 'requests' && (
        <section className="flex flex-col gap-3" aria-label="Solicitações de amizade">
          <h2 className="text-sm font-semibold">Solicitações</h2>
          {social.loading ? <LoadingRows /> : social.requests.length === 0 ? (
            <EmptyState icon={<UserPlus />} title="Tudo em dia" description="Quando alguém enviar uma solicitação, ela aparecerá aqui." />
          ) : social.requests.map((request) => (
            <PersonLine key={request.friendship_id} name={request.display_name} username={request.username} detail={request.direction === 'incoming' ? 'Enviou uma solicitação' : 'Solicitação enviada'}>
              {request.direction === 'incoming' ? (
                <>
                  <Button size="sm" disabled={social.busyId === request.friendship_id} onClick={() => void social.actions.accept(request)}><Check className="size-4" /> Aceitar</Button>
                  <Button size="sm" variant="ghost" disabled={social.busyId === request.friendship_id} onClick={() => void social.actions.reject(request)}><X className="size-4" /> Recusar</Button>
                </>
              ) : (
                <Button size="sm" variant="secondary" disabled={social.busyId === request.friendship_id} onClick={() => void social.actions.cancel(request)}>Cancelar</Button>
              )}
            </PersonLine>
          ))}
        </section>
      )}

      {tab === 'discover' && (
        <section className="flex flex-col gap-3" aria-label="Encontrar pessoas">
          <div>
            <h2 className="text-sm font-semibold">Encontrar pessoas</h2>
            <p className="mt-1 text-xs text-muted">Pesquise pelo username. Digite pelo menos 3 caracteres.</p>
          </div>
          <Input label="Buscar username" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ex.: vitor_g" autoComplete="off" />
          {query.trim().length < 3 ? (
            <EmptyState icon={<Search />} title="Pesquise pelo username" description="Os resultados mostram apenas informações públicas básicas e respeitam bloqueios." />
          ) : social.searching ? <LoadingRows /> : social.results.length === 0 ? (
            <EmptyState icon={<Search />} title="Nenhum resultado" description="Não encontramos usuários disponíveis com esse início de username." />
          ) : social.results.map((person) => (
            <PersonLine key={person.user_id} name={person.display_name} username={person.username} avatarPath={person.avatar_path} status={person.presence}>
              <PresenceLabel status={person.presence} />
              {person.relationship === 'friends' ? <span className="text-xs text-success">Amigos</span> : null}
              {person.relationship === 'outgoing_pending' ? <span className="text-xs text-muted">Enviado</span> : null}
              {person.relationship === 'incoming_pending' ? <Button size="sm" variant="secondary" onClick={() => setTab('requests')}>Ver pedido</Button> : null}
              {person.relationship === 'none' ? <Button size="sm" disabled={social.busyId === person.user_id} onClick={() => void social.actions.send(person)}><UserPlus className="size-4" /> Adicionar</Button> : null}
              <Button size="sm" variant="ghost" disabled={social.busyId === person.user_id} aria-label={`Bloquear ${person.display_name}`} onClick={() => void social.actions.block(person.user_id)}><Ban className="size-4" /></Button>
            </PersonLine>
          ))}
        </section>
      )}

      {tab === 'blocked' && (
        <section className="flex flex-col gap-3" aria-label="Usuários bloqueados">
          <h2 className="text-sm font-semibold">Usuários bloqueados</h2>
          {social.loading ? <LoadingRows /> : social.blocks.length === 0 ? (
            <EmptyState icon={<Ban />} title="Nenhum usuário bloqueado" description="As pessoas que você bloquear aparecerão aqui." />
          ) : social.blocks.map((blocked) => (
            <BlockedRow key={blocked.user_id} blocked={blocked} busy={social.busyId === blocked.user_id} onUnblock={() => void social.actions.unblock(blocked.user_id)} />
          ))}
        </section>
      )}
    </div>
  )
}

function BlockedRow({ blocked, busy, onUnblock }: { blocked: SocialBlock; busy: boolean; onUnblock: () => void }) {
  return <PersonLine name={blocked.display_name} username={blocked.username} detail="Bloqueado">
    <Button size="sm" variant="secondary" disabled={busy} onClick={onUnblock}>Desbloquear</Button>
  </PersonLine>
}

function LoadingRows() {
  return <div className="flex flex-col gap-2" role="status" aria-label="Carregando pessoas">
    <div className="h-[68px] animate-pulse rounded-lg bg-raised" />
    <div className="h-[68px] animate-pulse rounded-lg bg-raised" />
    <div className="h-[68px] animate-pulse rounded-lg bg-raised" />
  </div>
}
