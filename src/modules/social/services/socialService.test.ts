import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetFake, supabase } from '../../../test/fakeSupabase'
import { searchUsers, socialErrorMessage } from './socialService'

vi.mock(
  '../../../services/supabase/client',
  async () => (await import('../../../test/fakeSupabase')).fakeClientModule,
)

describe('socialService', () => {
  beforeEach(() => resetFake())

  it('pesquisa por username através da função segura do banco', async () => {
    await searchUsers('bob')
    expect(supabase.rpc).toHaveBeenCalledWith('search_social_users', {
      p_query: 'bob',
      p_limit: 20,
    })
  })

  it('traduz erros esperados de ações sociais', () => {
    expect(socialErrorMessage(new Error('request_already_sent'))).toContain('já enviou')
    expect(socialErrorMessage(new Error('social_rate_limited'))).toContain('limite')
    expect(socialErrorMessage(new Error('user_unavailable'))).toContain('Não foi possível')
  })

  it('não expõe detalhes técnicos desconhecidos', () => {
    expect(socialErrorMessage(new Error('postgres connection refused'))).toBe(
      'Não foi possível concluir. Confira sua conexão e tente novamente.',
    )
  })
})
