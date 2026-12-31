import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { MessageCircle, Send, Users } from 'lucide-react'
import { EmptyState } from '../../../components/shared/EmptyState'
import { Avatar } from '../../../components/ui/Avatar'
import { Button } from '../../../components/ui/Button'
import { useAuth, useAvatarUrl } from '../../identity'
import { getFriends } from '../../social/services/socialService'
import type { SocialFriend } from '../../social/types'
import { useMessages } from '../hooks/useMessages'
import type { CommunicationMessage, ConversationSummary } from '../types'

function ConversationRow({
  conversation,
  active,
  onClick,
}: {
  conversation: ConversationSummary
  active: boolean
  onClick: () => void
}) {
  const avatarUrl = useAvatarUrl(conversation.avatar_path)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-raised ' + (active ? 'bg-raised ring-1 ring-line' : '')}
    >
      <Avatar name={conversation.display_name} src={avatarUrl} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{conversation.display_name}</span>
        <span className="block truncate text-xs text-muted">
          {conversation.last_message_content ?? '@' + conversation.username}
        </span>
      </span>
      {conversation.unread_count > 0 && (
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-on-accent">
          {conversation.unread_count > 9 ? '9+' : conversation.unread_count}
        </span>
      )}
    </button>
  )
}

function FriendRow({ friend, onStart, loading }: { friend: SocialFriend; onStart: () => void; loading: boolean }) {
  const avatarUrl = useAvatarUrl(friend.avatar_path)
  return (
    <div className="flex items-center gap-2 rounded-md px-2 py-2">
      <Avatar name={friend.display_name} src={avatarUrl} size="sm" />
      <span className="min-w-0 flex-1 truncate text-sm">{friend.display_name}</span>
      <Button size="sm" variant="secondary" loading={loading} onClick={onStart}>Conversar</Button>
    </div>
  )
}

function MessageRow({ message, own }: { message: CommunicationMessage; own: boolean }) {
  return (
    <div className={'flex w-full ' + (own ? 'justify-end' : 'justify-start')}>
      <article className={'max-w-[85%] rounded-xl px-3 py-2 ' + (own ? 'bg-accent/12' : 'bg-raised')}>
        {!own && <p className="mb-1 text-xs font-medium text-muted">{message.display_name}</p>}
        <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
        <time className="mt-1 block text-right text-[10px] text-muted">
          {new Date(message.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </time>
      </article>
    </div>
  )
}

export default function MessagesPage() {
  const { user } = useAuth()
  const chat = useMessages(user?.id)
  const [friends, setFriends] = useState<SocialFriend[]>([])
  const [friendsLoading, setFriendsLoading] = useState(true)
  const [startingUserId, setStartingUserId] = useState<string | null>(null)
  const [friendsError, setFriendsError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    let active = true
    if (!user) {
      setFriends([])
      setFriendsLoading(false)
      return
    }
    setFriendsLoading(true)
    void getFriends()
      .then((next) => active && setFriends(next))
      .catch(() => active && setFriendsError('Não foi possível carregar seus amigos.'))
      .finally(() => active && setFriendsLoading(false))
    return () => { active = false }
  }, [user])

  if (!user) return null

  const selected = chat.conversations.find(
    (conversation) => conversation.conversation_id === chat.activeConversationId,
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || content.length > 4000) return
    const sent = await chat.send(content)
    if (sent) setDraft('')
  }

  async function handleStartConversation(friend: SocialFriend) {
    setStartingUserId(friend.user_id)
    await chat.startConversation(friend.user_id)
    setStartingUserId(null)
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4 sm:p-6">
      <header>
        <p className="text-xs font-medium tracking-[0.14em] text-muted uppercase">Communication</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Mensagens</h1>
        <p className="mt-1 text-sm text-muted">Converse em particular com seus amigos do Ermis.</p>
      </header>

      {(chat.error || friendsError) && (
        <p role="alert" className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {chat.error ?? friendsError}
        </p>
      )}

      <div className="grid min-h-[620px] gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col gap-4 rounded-lg border border-line bg-surface p-3">
          <section className="flex min-h-0 flex-1 flex-col gap-2">
            <h2 className="px-2 text-xs font-semibold tracking-wide text-muted uppercase">Conversas</h2>
            {chat.loadingConversations ? (
              <p className="px-2 py-3 text-sm text-muted">Carregando conversas…</p>
            ) : chat.conversations.length === 0 ? (
              <p className="px-2 py-3 text-sm text-muted">Você ainda não iniciou uma conversa.</p>
            ) : (
              <div className="flex flex-col gap-1">
                {chat.conversations.map((conversation) => (
                  <ConversationRow
                    key={conversation.conversation_id}
                    conversation={conversation}
                    active={conversation.conversation_id === chat.activeConversationId}
                    onClick={() => chat.openConversation(conversation.conversation_id)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="border-t border-line pt-3">
            <h2 className="mb-2 px-2 text-xs font-semibold tracking-wide text-muted uppercase">Nova conversa</h2>
            {friendsLoading ? (
              <p className="px-2 py-2 text-xs text-muted">Carregando amigos…</p>
            ) : friends.length === 0 ? (
              <div className="px-2 py-2">
                <p className="text-xs text-muted">Adicione alguém antes de iniciar uma conversa.</p>
                <Link to="/friends" className="mt-2 inline-block text-xs text-fg underline underline-offset-4">Encontrar amigos</Link>
              </div>
            ) : (
              <div className="flex max-h-48 flex-col gap-1 overflow-y-auto">
                {friends.map((friend) => (
                  <FriendRow
                    key={friend.friendship_id}
                    friend={friend}
                    loading={startingUserId === friend.user_id}
                    onStart={() => void handleStartConversation(friend)}
                  />
                ))}
              </div>
            )}
          </section>
        </aside>

        <section className="flex min-h-[560px] min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface">
          {selected ? (
            <>
              <header className="flex items-center justify-between border-b border-line px-4 py-3">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold">{selected.display_name}</h2>
                  <p className="text-xs text-muted">@{selected.username}</p>
                </div>
                <span className={'text-xs ' + (chat.realtimeStatus === 'connected' ? 'text-success' : 'text-muted')}>
                  {chat.realtimeStatus === 'connected' ? 'Ao vivo' : chat.realtimeStatus === 'connecting' ? 'Conectando…' : 'Sem tempo real'}
                </span>
              </header>

              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite" aria-label="Histórico da conversa">
                {chat.messages.length >= 50 && (
                  <Button size="sm" variant="secondary" loading={chat.loadingOlder} onClick={() => void chat.loadOlderMessages()}>
                    Carregar mensagens anteriores
                  </Button>
                )}
                {chat.loadingMessages ? (
                  <p className="m-auto text-sm text-muted">Carregando mensagens…</p>
                ) : chat.messages.length === 0 ? (
                  <EmptyState icon={<MessageCircle />} title="Comece a conversa" description="Envie a primeira mensagem. Ela ficará salva no histórico." />
                ) : (
                  chat.messages.map((message) => (
                    <MessageRow key={message.id} message={message} own={message.sender_id === user.id} />
                  ))
                )}
              </div>

              <form onSubmit={(event) => void handleSubmit(event)} className="flex items-end gap-2 border-t border-line p-3">
                <textarea
                  aria-label="Escreva uma mensagem"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Escreva uma mensagem…"
                  maxLength={4000}
                  rows={2}
                  className="min-h-10 max-h-32 min-w-0 flex-1 resize-y rounded-md border border-line bg-canvas px-3 py-2 text-sm text-fg placeholder:text-muted focus-visible:border-ring focus-visible:outline-none"
                />
                <Button type="submit" disabled={!draft.trim() || draft.length > 4000 || chat.sending} loading={chat.sending} aria-label="Enviar mensagem">
                  <Send className="size-4" />
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState
                icon={<Users />}
                title="Suas conversas começam com amigos"
                description="Escolha um amigo na lateral para abrir uma conversa privada. As mensagens ficam salvas no banco."
              />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
