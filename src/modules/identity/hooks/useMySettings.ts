import { useCallback, useEffect, useState } from 'react'
import { getMySettings, updateMySettings } from '../services/settingsService'
import type { UserSettings } from '../types/settings.types'

type Loaded = { userId: string; settings: UserSettings | null }

/** Carrega e salva as preferências do usuário. `settings` é null enquanto carrega ou se falhar. */
export function useMySettings(userId: string | null) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    if (!userId) return
    let active = true
    getMySettings(userId)
      .then((settings) => active && setLoaded({ userId, settings }))
      .catch(() => active && setLoaded({ userId, settings: null }))
    return () => {
      active = false
    }
  }, [userId])

  const settings = loaded && loaded.userId === userId ? loaded.settings : null
  const loading = userId !== null && loaded?.userId !== userId

  /** Devolve true se salvou. Só muda a tela depois que o banco confirmou. */
  const save = useCallback(
    async (patch: Partial<UserSettings>) => {
      if (!userId) return false
      try {
        const next = await updateMySettings(userId, patch)
        setLoaded({ userId, settings: next })
        return true
      } catch {
        return false
      }
    },
    [userId],
  )

  return { settings, loading, save }
}
