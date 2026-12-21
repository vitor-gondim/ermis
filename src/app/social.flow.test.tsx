import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeSession, resetFake, supabase } from '../test/fakeSupabase'
import { renderApp } from '../test/renderApp'

vi.mock(
  '../services/supabase/client',
  async () => (await import('../test/fakeSupabase')).fakeClientModule,
)

describe('Social', () => {
  beforeEach(() => resetFake({ session: fakeSession() }))

  it('mostra a área social e estados vazios claros', async () => {
    renderApp('/friends')
    expect(await screen.findByRole('heading', { name: 'Pessoas' })).toBeInTheDocument()
    expect(await screen.findByText('Sua lista começa aqui')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Solicitações/ }))
    expect(await screen.findByText('Tudo em dia')).toBeInTheDocument()
  })

  it('pesquisa pelo username após o usuário digitar pelo menos três caracteres', async () => {
    renderApp('/friends')
    await userEvent.click(await screen.findByRole('tab', { name: 'Adicionar amigos' }))
    await userEvent.type(screen.getByLabelText('Buscar username'), 'bob')
    await waitFor(() => {
      expect(supabase.rpc).toHaveBeenCalledWith('search_social_users', {
        p_query: 'bob',
        p_limit: 20,
      })
    })
  })

  it('exibe amigos retornados pelo serviço e presença offline como fallback', async () => {
    supabase.rpc.mockImplementation(async (name: string) => {
      if (name === 'get_social_friends') {
        return {
          data: [{
            friendship_id: 'friendship-1',
            user_id: 'user-2',
            username: 'bob',
            display_name: 'Bob',
            avatar_path: null,
            presence_visible: true,
          }],
          error: null,
        }
      }
      return { data: [], error: null }
    })
    renderApp('/friends')
    expect(await screen.findByText('Bob')).toBeInTheDocument()
    expect(screen.getByText('Offline')).toBeInTheDocument()
  })

  it('permite aceitar uma solicitação recebida através da RPC', async () => {
    supabase.rpc.mockImplementation(async (name: string) => {
      if (name === 'get_social_requests') {
        return {
          data: [{
            friendship_id: 'request-1',
            user_id: 'user-2',
            username: 'bob',
            display_name: 'Bob',
            direction: 'incoming',
            created_at: '2026-12-21T00:00:00Z',
          }],
          error: null,
        }
      }
      return { data: [], error: null }
    })
    renderApp('/friends')
    await userEvent.click(await screen.findByRole('tab', { name: /Solicitações/ }))
    await userEvent.click(await screen.findByRole('button', { name: /Aceitar/ }))
    await waitFor(() => expect(supabase.rpc).toHaveBeenCalledWith('respond_friend_request', {
      p_friendship_id: 'request-1',
      p_accept: true,
    }))
  })
})
