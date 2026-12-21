import { Navigate, Outlet, useLocation } from 'react-router'
import { FullScreenLoading } from '../../components/shared/FullScreenLoading'
import { useAuth } from '../../modules/identity'

/** Rotas só para visitantes (login, cadastro). Quem já está logado vai para o app. */
export function GuestOnly() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullScreenLoading />
  if (status === 'authenticated') {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/'} replace />
  }
  return <Outlet />
}
