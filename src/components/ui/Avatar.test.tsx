import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('mostra as iniciais quando não há imagem', () => {
    render(<Avatar name="Ana Souza" />)
    expect(screen.getByText('AS')).toBeInTheDocument()
  })

  it('anuncia o status de presença por texto, não só por cor', () => {
    render(<Avatar name="Ana Souza" status="busy" />)
    expect(screen.getByRole('img', { name: 'Ocupado' })).toBeInTheDocument()
  })
})
