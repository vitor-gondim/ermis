import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { failNext, fakeSession, resetFake, storage, writes } from '../test/fakeSupabase'
import { renderApp } from '../test/renderApp'

vi.mock(
  '../services/supabase/client',
  async () => (await import('../test/fakeSupabase')).fakeClientModule,
)

describe('Configurações', () => {
  beforeEach(() => {
    localStorage.clear()
    resetFake({ session: fakeSession() })
  })

  it('o avatar do menu leva para /settings', async () => {
    renderApp('/')
    await userEvent.click(await screen.findByRole('link', { name: 'Configurações' }))
    expect(await screen.findByRole('heading', { name: 'Configurações' })).toBeInTheDocument()
  })

  it('mostra o username como somente leitura', async () => {
    renderApp('/settings')
    const field = await screen.findByLabelText('Nome de usuário')
    expect(field).toHaveValue('@alice')
    expect(field).toHaveAttribute('readonly')
  })

  it('salva o nome e atualiza o app todo', async () => {
    renderApp('/settings')
    const input = await screen.findByLabelText('Nome de exibição')
    await userEvent.clear(input)
    await userEvent.type(input, 'Alice Souza')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar nome' }))
    expect(await screen.findByText('Nome salvo.')).toBeInTheDocument()
    expect(writes).toContainEqual({ table: 'profiles', patch: { display_name: 'Alice Souza' } })
    expect(screen.getByRole('link', { name: 'Configurações' })).toHaveAttribute(
      'title',
      'Alice Souza (@alice)',
    )
  })

  it('não envia nome vazio nem grande demais', async () => {
    renderApp('/settings')
    const input = await screen.findByLabelText('Nome de exibição')
    await userEvent.clear(input)
    await userEvent.click(screen.getByRole('button', { name: 'Salvar nome' }))
    expect(await screen.findByText('Informe um nome de exibição.')).toBeInTheDocument()
    expect(writes).toHaveLength(0)
  })

  it('mostra erro quando o banco recusa o nome', async () => {
    renderApp('/settings')
    const input = await screen.findByLabelText('Nome de exibição')
    await userEvent.type(input, 'x')
    failNext.write = true
    await userEvent.click(screen.getByRole('button', { name: 'Salvar nome' }))
    expect(await screen.findByText(/Não foi possível salvar o nome/)).toBeInTheDocument()
  })

  it('carrega as preferências e salva o status escolhido', async () => {
    renderApp('/settings')
    expect(await screen.findByRole('radio', { name: 'Online' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Só amigos' })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'Ocupado' }))
    expect(await screen.findByText('Salvo.')).toBeInTheDocument()
    expect(writes).toContainEqual({ table: 'user_settings', patch: { presence_status: 'busy' } })
    expect(screen.getByRole('radio', { name: 'Ocupado' })).toBeChecked()
  })

  it('salva a visibilidade da presença', async () => {
    renderApp('/settings')
    await userEvent.click(await screen.findByRole('radio', { name: 'Ninguém' }))
    await waitFor(() =>
      expect(writes).toContainEqual({
        table: 'user_settings',
        patch: { presence_visibility: 'nobody' },
      }),
    )
  })

  it('se salvar falhar, mostra erro e mantém a opção antiga', async () => {
    renderApp('/settings')
    await screen.findByRole('radio', { name: 'Online' })
    failNext.write = true
    await userEvent.click(screen.getByRole('radio', { name: 'Ausente' }))
    expect(await screen.findByText(/Não foi possível salvar\. Tente/)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Online' })).toBeChecked()
  })

  describe('foto', () => {
    const png = (size = 10) => {
      const f = new File(['x'], 'foto.png', { type: 'image/png' })
      Object.defineProperty(f, 'size', { value: size })
      return f
    }

    it('envia para a pasta do próprio usuário e grava o caminho', async () => {
      renderApp('/settings')
      const input = await screen.findByLabelText('Escolher foto de perfil')
      await userEvent.upload(input, png())
      expect(await screen.findByText('Foto atualizada.')).toBeInTheDocument()
      const [path] = storage.upload.mock.calls[0]
      expect(path).toMatch(/^user-1\/[0-9a-f-]+\.png$/)
      expect(writes).toContainEqual({ table: 'profiles', patch: { avatar_path: path } })
    })

    it('recusa tipo errado e arquivo grande sem enviar nada', async () => {
      renderApp('/settings')
      const input = await screen.findByLabelText('Escolher foto de perfil')
      await userEvent.upload(input, png(3 * 1024 * 1024))
      expect(await screen.findByText('A imagem pode ter no máximo 2 MB.')).toBeInTheDocument()
      expect(storage.upload).not.toHaveBeenCalled()
    })

    it('se gravar no perfil falhar, apaga o arquivo recém-enviado', async () => {
      renderApp('/settings')
      const input = await screen.findByLabelText('Escolher foto de perfil')
      failNext.write = true
      await userEvent.upload(input, png())
      expect(await screen.findByText(/Não foi possível enviar a foto/)).toBeInTheDocument()
      expect(storage.remove).toHaveBeenCalledWith([storage.upload.mock.calls[0][0]])
    })

    it('troca a foto apagando a anterior e permite remover', async () => {
      renderApp('/settings')
      const input = await screen.findByLabelText('Escolher foto de perfil')
      await userEvent.upload(input, png())
      await screen.findByText('Foto atualizada.')
      const first = storage.upload.mock.calls[0][0]
      await userEvent.upload(input, png())
      await waitFor(() => expect(storage.upload).toHaveBeenCalledTimes(2))
      await waitFor(() => expect(storage.remove).toHaveBeenCalledWith([first]))
      await userEvent.click(screen.getByRole('button', { name: 'Remover foto' }))
      expect(await screen.findByText('Foto removida.')).toBeInTheDocument()
      expect(writes.at(-1)).toEqual({ table: 'profiles', patch: { avatar_path: null } })
    })
  })
})
