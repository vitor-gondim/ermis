import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeSession, resetFake } from '../test/fakeSupabase'
import { renderApp } from '../test/renderApp'

vi.mock(
  '../services/supabase/client',
  async () => (await import('../test/fakeSupabase')).fakeClientModule,
)

describe('App shell (usuário logado)', () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = 'dark'
    localStorage.clear()
    resetFake({ session: fakeSession() })
  })

  it('mostra só Home, Messages e Spaces na navegação (escopo do MVP)', async () => {
    renderApp()
    expect(
      await screen.findByRole('navigation', { name: 'Navegação principal' }),
    ).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: /Olá/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Messages' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Spaces' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Focus' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Discover' })).not.toBeInTheDocument()
  })

  it('cumprimenta o usuário pelo nome do perfil real', async () => {
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Olá, Alice' })).toBeInTheDocument()
  })

  it('navega entre as páginas', async () => {
    renderApp()
    await userEvent.click(await screen.findByRole('link', { name: 'Messages' }))
    expect(await screen.findByRole('heading', { name: 'Mensagens', level: 1 })).toBeInTheDocument()
    expect(await screen.findByText('Suas conversas começam com amigos')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Spaces' }))
    expect(await screen.findByText('Nenhum Space selecionado')).toBeInTheDocument()
  })

  it('mostra página 404 para rota desconhecida', async () => {
    renderApp('/nao-existe')
    expect(await screen.findByText('Página não encontrada')).toBeInTheDocument()
  })

  it('recolhe e abre o painel de detalhes', async () => {
    renderApp()
    const toggle = await screen.findByRole('button', { name: 'Recolher painel de detalhes' })
    expect(screen.getByRole('complementary', { name: 'Painel de detalhes' })).toBeInTheDocument()
    await userEvent.click(toggle)
    expect(
      screen.queryByRole('complementary', { name: 'Painel de detalhes' }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir painel de detalhes' })).toBeInTheDocument()
  })

  it('alterna o tema e guarda a escolha', async () => {
    renderApp()
    await userEvent.click(await screen.findByRole('button', { name: 'Mudar para tema claro' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('ermis-theme-v2')).toBe('light')
    expect(screen.getByRole('button', { name: 'Mudar para tema escuro' })).toBeInTheDocument()
  })
})
