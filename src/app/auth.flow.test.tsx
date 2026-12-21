import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeSession, resetFake, supabase } from '../test/fakeSupabase'
import { renderApp } from '../test/renderApp'

vi.mock(
  '../services/supabase/client',
  async () => (await import('../test/fakeSupabase')).fakeClientModule,
)

const auth = supabase.auth

describe('proteção de rotas', () => {
  beforeEach(() => resetFake())

  it('visitante que abre / é levado a /login', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Entrar no Ermis' })).toBeInTheDocument()
  })

  it('visitante que abre /messages é levado a /login e não vê o conteúdo', async () => {
    renderApp('/messages')
    expect(await screen.findByRole('heading', { name: 'Entrar no Ermis' })).toBeInTheDocument()
    expect(screen.queryByText('Nenhuma conversa selecionada')).not.toBeInTheDocument()
  })

  it('usuário logado que abre /login é levado ao app', async () => {
    resetFake({ session: fakeSession() })
    renderApp('/login')
    expect(await screen.findByRole('heading', { name: 'Olá, Alice' })).toBeInTheDocument()
  })

  it('depois do login, volta para a página que o visitante tentou abrir', async () => {
    resetFake({ session: fakeSession() })
    renderApp('/login', { from: '/spaces' })
    expect(await screen.findByText('Nenhum Space selecionado')).toBeInTheDocument()
  })

  it('sair leva de volta a /login e fecha o app', async () => {
    resetFake({ session: fakeSession() })
    renderApp('/')
    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }))
    expect(auth.signOut).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('heading', { name: 'Entrar no Ermis' })).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'Navegação principal' }),
    ).not.toBeInTheDocument()
  })
})

describe('login', () => {
  beforeEach(() => resetFake())

  it('valida os campos antes de chamar o Supabase', async () => {
    renderApp('/login')
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Informe seu e-mail.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
    expect(auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it('envia e-mail (sem espaços) e senha', async () => {
    renderApp('/login')
    await userEvent.type(await screen.findByLabelText('E-mail'), ' alice@test.dev ')
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-segura')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    await waitFor(() =>
      expect(auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'alice@test.dev',
        password: 'senha-segura',
      }),
    )
  })

  it('mostra erro genérico para credenciais erradas, sem texto técnico', async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: {},
      error: { code: 'invalid_credentials', message: 'Invalid login credentials', status: 400 },
    })
    renderApp('/login')
    await userEvent.type(await screen.findByLabelText('E-mail'), 'alice@test.dev')
    await userEvent.type(screen.getByLabelText('Senha'), 'errada123')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.')
    expect(screen.queryByText(/Invalid login credentials/)).not.toBeInTheDocument()
  })
})

describe('cadastro', () => {
  beforeEach(() => resetFake())

  async function fillValid(overrides: { username?: string } = {}) {
    await userEvent.type(await screen.findByLabelText('E-mail'), 'nova@test.dev')
    await userEvent.type(screen.getByLabelText('Username'), overrides.username ?? '  Nova_User ')
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-segura')
  }

  it('mostra erros de campo e não chama o Supabase', async () => {
    renderApp('/signup')
    await userEvent.type(await screen.findByLabelText('Username'), 'a b')
    await userEvent.type(screen.getByLabelText('Senha'), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByText('Informe seu e-mail.')).toBeInTheDocument()
    expect(screen.getByText('Use apenas letras, números e _ (sem espaços).')).toBeInTheDocument()
    expect(screen.getByText('A senha precisa ter pelo menos 8 caracteres.')).toBeInTheDocument()
    expect(auth.signUp).not.toHaveBeenCalled()
  })

  it('envia o username normalizado em options.data e avisa para confirmar o e-mail', async () => {
    renderApp('/signup')
    await fillValid()
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    await waitFor(() => expect(auth.signUp).toHaveBeenCalledTimes(1))
    const arg = auth.signUp.mock.calls[0][0]
    expect(arg.email).toBe('nova@test.dev')
    expect(arg.password).toBe('senha-segura')
    expect(arg.options.data).toEqual({ username: 'nova_user', display_name: '' })

    expect(await screen.findByRole('heading', { name: 'Confirme seu e-mail' })).toBeInTheDocument()
  })

  it('username repetido: mostra mensagem amigável e continua no formulário', async () => {
    auth.signUp.mockResolvedValue({
      data: { session: null },
      error: { message: 'Database error saving new user', status: 500 },
    })
    renderApp('/signup')
    await fillValid({ username: 'alice' })
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/username já está em uso/)
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
  })
})

describe('recuperação de senha', () => {
  beforeEach(() => resetFake())

  it('pede o link e confirma sem revelar se a conta existe', async () => {
    renderApp('/forgot-password')
    await userEvent.type(await screen.findByLabelText('E-mail'), 'qualquer@test.dev')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar link' }))
    expect(await screen.findByRole('status')).toHaveTextContent(/Se houver uma conta/)
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'qualquer@test.dev',
      expect.objectContaining({ redirectTo: expect.stringContaining('/reset-password') }),
    )
  })

  it('/reset-password sem sessão mostra link inválido', async () => {
    renderApp('/reset-password')
    expect(await screen.findByRole('heading', { name: 'Link inválido' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pedir um novo link' })).toBeInTheDocument()
  })

  it('/reset-password com sessão de recuperação valida e salva a nova senha', async () => {
    resetFake({ session: fakeSession() })
    renderApp('/reset-password')
    await userEvent.type(await screen.findByLabelText('Nova senha'), 'nova-senha-1')
    await userEvent.type(screen.getByLabelText('Repita a nova senha'), 'diferente-22')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar senha' }))
    expect(await screen.findByText('As senhas não são iguais.')).toBeInTheDocument()
    expect(auth.updateUser).not.toHaveBeenCalled()

    await userEvent.clear(screen.getByLabelText('Repita a nova senha'))
    await userEvent.type(screen.getByLabelText('Repita a nova senha'), 'nova-senha-1')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar senha' }))
    await waitFor(() => expect(auth.updateUser).toHaveBeenCalledWith({ password: 'nova-senha-1' }))
    expect(await screen.findByRole('heading', { name: 'Olá, Alice' })).toBeInTheDocument()
  })
})
