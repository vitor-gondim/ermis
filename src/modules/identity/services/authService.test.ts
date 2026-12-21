import { describe, expect, it, vi } from 'vitest'

// O cliente Supabase é trocado por um falso: estes testes não falam com a internet.
vi.mock('../../../services/supabase/client', () => ({ supabase: {} }))

import { translateAuthError } from './authService'

describe('translateAuthError', () => {
  it('traduz credenciais inválidas sem revelar se o e-mail existe', () => {
    expect(translateAuthError({ code: 'invalid_credentials' })).toBe('E-mail ou senha incorretos.')
    expect(translateAuthError({ message: 'Invalid login credentials' })).toBe(
      'E-mail ou senha incorretos.',
    )
  })

  it('orienta a confirmar o e-mail', () => {
    expect(translateAuthError({ code: 'email_not_confirmed' })).toMatch(/Confirme seu e-mail/)
  })

  it('traduz limite de tentativas', () => {
    expect(translateAuthError({ status: 429 })).toMatch(/Muitas tentativas/)
    expect(translateAuthError({ code: 'over_email_send_rate_limit' })).toMatch(/Muitas tentativas/)
  })

  it('mapeia a falha da trigger (username repetido/inválido) para mensagem amigável', () => {
    expect(translateAuthError({ message: 'Database error saving new user' })).toMatch(/username/)
  })

  it('não diz que o e-mail já está cadastrado', () => {
    const message = translateAuthError({ code: 'user_already_exists' })
    expect(message).not.toMatch(/já (está|foi) (cadastrad|registrad)/i)
  })

  it('usa mensagem genérica para erros desconhecidos e não vaza o texto técnico', () => {
    const message = translateAuthError({ message: 'pg: connection refused at 10.0.0.5' })
    expect(message).toBe('Algo deu errado. Tente novamente em instantes.')
  })
})
