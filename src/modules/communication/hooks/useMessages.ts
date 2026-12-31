import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '../../../services/supabase/client'
import {
  communicationErrorMessage,
  getDirectMessages,
  getMyConversations,
  markDirectConversationRead,
  sendDirectMessage,
  startDirectConversation,
} from '../services/communicationService'
import type { CommunicationMessage, ConversationSummary, RealtimeConnectionStatus } from '../types'

export function useMessages(userId: string | undefined) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<CommunicationMessage[]>([])
  const [loadingConversations, setLoadingConversations] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeConnectionStatus>('disconnected')
  const activeConversationRef = useRef<string | null>(null)

  useEffect(() => {
    activeConversationRef.current = activeConversationId
  }, [activeConversationId])

  const refreshConversations = useCallback(async () => {
    if (!userId) return
    const next = await getMyConversations()
    setConversations(next)
    return next
  }, [userId])

  useEffect(() => {
    let active = true
    setLoadingConversations(true)
    setError(null)
    if (!userId) {
      setConversations([])
      setMessages([])
      setActiveConversationId(null)
      setLoadingConversations(false)
      return
    }

    void getMyConversations()
      .then((next) => {
        if (!active) return
        setConversations(next)
        setActiveConversationId((current) =>
          current && next.some((conversation) => conversation.conversation_id === current)
            ? current
            : next[0]?.conversation_id ?? null,
        )
      })
      .catch((err: unknown) => active && setError(communicationErrorMessage(err)))
      .finally(() => active && setLoadingConversations(false))

    return () => { active = false }
  }, [userId])

  const refreshActiveMessages = useCallback(async (conversationId: string) => {
    const next = await getDirectMessages(conversationId)
    if (activeConversationRef.current !== conversationId) return
    setMessages(next)
    await markDirectConversationRead(conversationId)
    if (activeConversationRef.current !== conversationId) return
    await refreshConversations()
  }, [refreshConversations])

  useEffect(() => {
    if (!userId || !activeConversationId) {
      setMessages([])
      setRealtimeStatus('disconnected')
      return
    }

    let active = true
    setLoadingMessages(true)
    setRealtimeStatus('connecting')
    setError(null)

    void refreshActiveMessages(activeConversationId)
      .catch((err: unknown) => {
        if (!active) return
        setMessages([])
        setActiveConversationId(null)
        setError(communicationErrorMessage(err))
      })
      .finally(() => active && setLoadingMessages(false))

    // Um único canal privado por usuário mantém a caixa de entrada sincronizada.
    // O RLS da tabela public.messages continua filtrando cada evento por conversa.
    const inboxChannel: RealtimeChannel = supabase
      .channel('ermis-inbox:' + userId, { config: { private: true } })
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (event) => {
          const inserted = event.new as { conversation_id?: string }
          void refreshConversations().catch((err: unknown) => {
            if (active) setError(communicationErrorMessage(err))
          })
          if (inserted.conversation_id === activeConversationId) {
            void refreshActiveMessages(activeConversationId).catch((err: unknown) => {
              if (active) setError(communicationErrorMessage(err))
            })
          }
        },
      )
      .subscribe((status) => {
        if (!active) return
        if (status === 'SUBSCRIBED') setRealtimeStatus('connected')
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setRealtimeStatus('disconnected')
        }
      })

    // Mudanças de amizade/bloqueio pedem uma nova checagem de autorização.
    const socialChannel: RealtimeChannel = supabase
      .channel('ermis-social-updates', { config: { private: true } })
      .on('broadcast', { event: 'social_state_changed' }, (event) => {
        const changedUserId = (event.payload as { user_id?: string } | null)?.user_id
        if (changedUserId !== userId) return
        void getDirectMessages(activeConversationId)
          .then(() => refreshActiveMessages(activeConversationId))
          .catch(() => {
            if (!active) return
            setMessages([])
            setActiveConversationId(null)
            setError('Essa conversa não está mais disponível.')
            void refreshConversations()
          })
      })
      .subscribe()

    return () => {
      active = false
      void supabase.removeChannel(inboxChannel)
      void supabase.removeChannel(socialChannel)
    }
  }, [userId, activeConversationId, refreshActiveMessages, refreshConversations])

  const openConversation = useCallback((conversationId: string) => {
    setError(null)
    setActiveConversationId(conversationId)
  }, [])

  const startConversation = useCallback(async (otherUserId: string) => {
    setError(null)
    try {
      const conversationId = await startDirectConversation(otherUserId)
      await refreshConversations()
      setActiveConversationId(conversationId)
      return true
    } catch (err) {
      setError(communicationErrorMessage(err))
      return false
    }
  }, [refreshConversations])

  const loadOlderMessages = useCallback(async () => {
    if (!activeConversationId || messages.length < 50 || loadingOlder) return
    const oldest = messages[0]
    if (!oldest) return
    setLoadingOlder(true)
    try {
      const older = await getDirectMessages(activeConversationId, oldest)
      setMessages((current) => [...older, ...current])
    } catch (err) {
      setError(communicationErrorMessage(err))
    } finally {
      setLoadingOlder(false)
    }
  }, [activeConversationId, messages, loadingOlder])

  const send = useCallback(async (content: string) => {
    if (!activeConversationId || !content.trim()) return false
    setSending(true)
    setError(null)
    try {
      await sendDirectMessage(activeConversationId, content)
      await refreshActiveMessages(activeConversationId)
      return true
    } catch (err) {
      setError(communicationErrorMessage(err))
      return false
    } finally {
      setSending(false)
    }
  }, [activeConversationId, refreshActiveMessages])

  return {
    conversations,
    activeConversationId,
    messages,
    loadingConversations,
    loadingMessages,
    loadingOlder,
    sending,
    error,
    realtimeStatus,
    openConversation,
    startConversation,
    loadOlderMessages,
    send,
  }
}
