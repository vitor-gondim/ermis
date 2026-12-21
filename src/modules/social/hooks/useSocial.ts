import { useCallback, useEffect, useMemo, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '../../../services/supabase/client'
import { getMySettings } from '../../identity/services/settingsService'
import type { PresenceStatus } from '../../../components/ui/Avatar'
import {
  blockUser,
  cancelFriendRequest,
  getBlocks,
  getFriends,
  getRequests,
  removeFriend,
  respondFriendRequest,
  searchUsers,
  sendFriendRequest,
  socialErrorMessage,
  unblockUser,
} from '../services/socialService'
import type { SocialBlock, SocialFriend, SocialRequest, SocialUser } from '../types'

interface PresencePayload {
  status?: PresenceStatus
}

function createPresenceKey(userId: string) {
  const randomId = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
  return `${userId}:${randomId}`
}

export function useSocial(userId: string | undefined) {
  const [friends, setFriends] = useState<SocialFriend[]>([])
  const [requests, setRequests] = useState<SocialRequest[]>([])
  const [blocks, setBlocks] = useState<SocialBlock[]>([])
  const [results, setResults] = useState<Omit<SocialUser, 'presence'>[]>([])
  const [presenceOnline, setPresenceOnline] = useState<Record<string, PresenceStatus>>({})
  const [presenceEpoch, setPresenceEpoch] = useState(0)
  const [lastQuery, setLastQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!userId) return
    try {
      const [nextFriends, nextRequests, nextBlocks] = await Promise.all([
        getFriends(),
        getRequests(),
        getBlocks(),
      ])
      setFriends(nextFriends)
      setRequests(nextRequests)
      setBlocks(nextBlocks)
      setError(null)
    } catch (err) {
      setError(socialErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [userId])

  const socialUserIds = useMemo(
    () => new Set([...friends.map((friend) => friend.user_id), ...results.map((person) => person.user_id)]),
    [friends, results],
  )
  const presenceTargets = useMemo(() => {
    const ids = [
      ...results.filter((person) => person.presence_visible).map((person) => person.user_id),
      ...friends.filter((friend) => friend.presence_visible).map((friend) => friend.user_id),
    ]
    return [...new Set(ids)].filter((id) => id !== userId).slice(0, 80)
  }, [friends, results, userId])

  const refreshSearch = useCallback(async () => {
    if (!lastQuery) return
    try {
      setResults(await searchUsers(lastQuery))
    } catch (err) {
      setError(socialErrorMessage(err))
    }
  }, [lastQuery])

  useEffect(() => {
    if (!userId) {
      setFriends([])
      setRequests([])
      setBlocks([])
      setLoading(false)
      return
    }
    void refresh()
  }, [userId, refresh])

  // Cada pessoa publica presença somente no próprio tópico. A RLS do tópico
  // autoriza leitores conforme privacidade e bloqueios, sem confiar em IDs no payload.
  useEffect(() => {
    if (!userId) return
    let active = true
    const channels: RealtimeChannel[] = []

    const reconnectForAuthorizationChange = () => {
      if (!active) return
      void refresh()
      setPresenceEpoch((epoch) => epoch + 1)
    }

    // Canal de eventos separado: o usuário pode recebê-los mesmo quando não
    // tem permissão para publicar presença (invisível ou visibilidade nobody).
    const eventChannel = supabase.channel('ermis-social-updates', {
      config: { private: true },
    })
    channels.push(eventChannel)
    eventChannel
      .on('broadcast', { event: 'social_state_changed' }, (message) => {
        const changedUserId = (message.payload as { user_id?: string } | null)?.user_id
        if (changedUserId && (changedUserId === userId || socialUserIds.has(changedUserId))) {
          reconnectForAuthorizationChange()
          void refreshSearch()
        }
      })
      .subscribe()

    const ownChannel = supabase.channel(`ermis-presence:${userId}`, {
      config: { private: true, presence: { key: createPresenceKey(userId) } },
    })
    channels.push(ownChannel)
    ownChannel.subscribe(async (status) => {
      if (status !== 'SUBSCRIBED') return
      try {
        const settings = await getMySettings(userId)
        if (!active) return
        if (settings.presence_visibility === 'nobody' || settings.presence_status === 'invisible') {
          await ownChannel.untrack()
        } else {
          await ownChannel.track({ status: settings.presence_status })
        }
      } catch {
        await ownChannel.untrack()
      }
    })

    for (const targetId of presenceTargets) {
      const channel = supabase.channel(`ermis-presence:${targetId}`, {
        config: { private: true, presence: { key: `${userId}:${crypto.randomUUID()}` } },
      })
      channels.push(channel)
      const sync = () => {
        const entries = Object.values(channel.presenceState<PresencePayload>()).flat()
        const status = entries.find((entry) => entry.status === 'online' || entry.status === 'away' || entry.status === 'busy')?.status ?? 'offline'
        if (active) setPresenceOnline((current) => ({ ...current, [targetId]: status }))
      }
      channel
        .on('presence', { event: 'sync' }, sync)
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') sync()
          else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            if (active) setPresenceOnline((current) => ({ ...current, [targetId]: 'offline' }))
          }
        })
    }

    return () => {
      active = false
      channels.forEach((channel) => void supabase.removeChannel(channel))
    }
  }, [userId, presenceTargets, presenceEpoch, refresh, socialUserIds, refreshSearch])

  const search = useCallback(async (query: string) => {
    const normalized = query.trim().toLowerCase()
    setLastQuery(normalized)
    if (normalized.length < 3 || !/^[a-z0-9_]{3,20}$/.test(normalized)) {
      setResults([])
      setSearching(false)
      return
    }
    setSearching(true)
    try {
      setResults(await searchUsers(normalized))
    } catch (err) {
      setError(socialErrorMessage(err))
      setResults([])
    } finally {
      setSearching(false)
    }
  }, [])

  const runAction = useCallback(async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id)
    setError(null)
    try {
      await action()
      await refresh()
      return true
    } catch (err) {
      setError(socialErrorMessage(err))
      return false
    } finally {
      setBusyId(null)
    }
  }, [refresh])

  const actions = useMemo(() => ({
    send: (user: SocialUser) => runAction(user.user_id, () => sendFriendRequest(user.user_id)),
    accept: (request: SocialRequest) => runAction(request.friendship_id, () => respondFriendRequest(request.friendship_id, true)),
    reject: (request: SocialRequest) => runAction(request.friendship_id, () => respondFriendRequest(request.friendship_id, false)),
    cancel: (request: SocialRequest) => runAction(request.friendship_id, () => cancelFriendRequest(request.friendship_id)),
    remove: (friend: SocialFriend) => runAction(friend.friendship_id, () => removeFriend(friend.friendship_id)),
    block: (userIdToBlock: string) => runAction(userIdToBlock, () => blockUser(userIdToBlock)),
    unblock: (userIdToUnblock: string) => runAction(userIdToUnblock, () => unblockUser(userIdToUnblock)),
  }), [runAction])

  const friendsWithPresence = useMemo(
    () => friends.map((friend) => ({
      ...friend,
      presence: presenceOnline[friend.user_id] ?? 'offline',
    })),
    [friends, presenceOnline],
  )
  const resultsWithPresence = useMemo(
    () => results.map((person) => ({
      ...person,
      presence: presenceOnline[person.user_id] ?? 'offline',
    })),
    [results, presenceOnline],
  )

  return {
    friends: friendsWithPresence,
    requests,
    blocks,
    results: resultsWithPresence,
    loading,
    searching,
    busyId,
    error,
    search,
    refresh,
    actions,
  }
}
