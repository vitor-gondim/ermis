import { Navigate, Outlet, useLocation } from 'react-router'
import { FullScreenLoading } from '../../components/shared/FullScreenLoading'
import { useAuth } from '../../modules/identity'

/**
 * Protege rotas que exigem login. Atenção: isto é só experiência de uso.
 * A proteção real dos dados é a RLS no banco (spec 10.1).
 */
export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullScreenLoading />
  if (status === 'unauthenticated') {
    // Guardamos de onde veio para voltar depois do login.
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}
