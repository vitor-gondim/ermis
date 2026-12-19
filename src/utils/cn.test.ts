import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('junta classes e ignora valores falsos', () => {
    expect(cn('a', false, undefined, 'b')).toBe('a b')
  })

  it('resolve conflitos do Tailwind: a última vence', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })
})
