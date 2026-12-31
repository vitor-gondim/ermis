import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeSession, resetFake, supabase } from '../../test/fakeSupabase'
import { renderApp } from '../../test/renderApp'

vi.mock(
  '../../services/supabase/client',
  async () => (await import('../../test/fakeSupabase')).fakeClientModule,
)

const conversation = {
  conversation_id: 'conversation-1',
  other_user_id: 'user-2',
  username: 'bob',
  display_name: 'Bob',
  avatar_path: null,
  last_message_content: null,
  last_message_at: null,
  unread_count: 0,
}
const friend = {
  friendship_id: 'friendship-1',
  user_id: 'user-2',
  username: 'bob',
  display_name: 'Bob',
  avatar_path: null,
  presence_visible: true,
}

describe('Messages', () => {
  beforeEach(() => resetFake({ session: fakeSession() }))

  it('inicia uma conversa direta com um amigo', async () => {
    supabase.rpc.mockImplementation(async (name: string) => {
      if (name === 'get_social_friends') return { data: [friend], error: null }
      if (name === 'get_my_conversations') return { data: [], error: null }
      if (name === 'start_direct_conversation') return { data: 'conversation-1', error: null }
      if (name === 'get_direct_messages') return { data: [], error: null }
      return { data: null, error: null }
    })

    renderApp('/messages')
    expect(await screen.findByRole('heading', { name: 'Mensagens' })).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Conversar' }))
    await waitFor(() => {
      expect(supabase.rpc).toHaveBeenCalledWith('start_direct_conversation', {
        p_other_user_id: 'user-2',
      })
    })
  })

  it('envia mensagens pela RPC autenticada', async () => {
    supabase.rpc.mockImplementation(async (name: string) => {
      if (name === 'get_social_friends') return { data: [friend], error: null }
      if (name === 'get_my_conversations') return { data: [conversation], error: null }
      if (name === 'get_direct_messages') return { data: [], error: null }
      if (name === 'send_direct_message') return { data: 'message-1', error: null }
      return { data: null, error: null }
    })
    renderApp('/messages')
    await screen.findByRole('heading', { name: 'Bob' })
    await userEvent.type(screen.getByLabelText('Escreva uma mensagem'), 'Olá, Bob!')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensagem' }))
    await waitFor(() => {
      expect(supabase.rpc).toHaveBeenCalledWith('send_direct_message', {
        p_conversation_id: 'conversation-1',
        p_content: 'Olá, Bob!',
      })
    })
  })
})
