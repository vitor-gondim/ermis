import { useEffect, useState } from 'react'
import { getAvatarUrl } from '../services/profileService'

/** Devolve um link temporário para a foto (ou undefined enquanto carrega / se não houver foto). */
export function useAvatarUrl(path: string | null | undefined): string | undefined {
  const [loaded, setLoaded] = useState<{ path: string; url: string | null } | null>(null)

  useEffect(() => {
    if (!path) return
    let active = true
    getAvatarUrl(path)
      .then((url) => active && setLoaded({ path, url }))
      .catch(() => active && setLoaded({ path, url: null }))
    return () => {
      active = false
    }
  }, [path])

  return path && loaded?.path === path ? (loaded.url ?? undefined) : undefined
}
