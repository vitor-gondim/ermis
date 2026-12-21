import { describe, expect, it } from 'vitest'
import {
  normalizeUsername,
  validateAvatarFile,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateRequiredDisplayName,
  validateUsername,
} from './validation'

describe('validateUsername', () => {
  it('aceita username válido, inclusive com maiúsculas e espaços nas pontas (normaliza)', () => {
    expect(validateUsername('alice_01')).toBeNull()
    expect(validateUsername('  Alice_01 ')).toBeNull()
    expect(normalizeUsername('  Alice_01 ')).toBe('alice_01')
  })

  it.each([
    ['', 'Escolha um username.'],
    ['ab', 'O username precisa ter pelo menos 3 caracteres.'],
    ['a'.repeat(21), 'O username pode ter no máximo 20 caracteres.'],
    ['bad name', 'Use apenas letras, números e _ (sem espaços).'],
    ['joão', 'Use apenas letras, números e _ (sem espaços).'],
    ['a-b-c', 'Use apenas letras, números e _ (sem espaços).'],
  ])('recusa %j', (value, message) => {
    expect(validateUsername(value)).toBe(message)
  })

  it('aceita exatamente 3 e exatamente 20 caracteres (limites)', () => {
    expect(validateUsername('abc')).toBeNull()
    expect(validateUsername('a'.repeat(20))).toBeNull()
  })
})

describe('validateEmail', () => {
  it('aceita e-mail comum e recusa formatos errados', () => {
    expect(validateEmail('a@b.com')).toBeNull()
    expect(validateEmail('')).not.toBeNull()
    expect(validateEmail('sem-arroba.com')).not.toBeNull()
    expect(validateEmail('a@b')).not.toBeNull()
  })
})

describe('validatePassword', () => {
  it('exige no mínimo 8 caracteres', () => {
    expect(validatePassword('1234567')).not.toBeNull()
    expect(validatePassword('12345678')).toBeNull()
    expect(validatePassword('')).not.toBeNull()
  })
})

describe('validateDisplayName', () => {
  it('aceita vazio e recusa mais de 40 caracteres', () => {
    expect(validateDisplayName('')).toBeNull()
    expect(validateDisplayName('a'.repeat(40))).toBeNull()
    expect(validateDisplayName('a'.repeat(41))).not.toBeNull()
  })
})

describe('validateRequiredDisplayName', () => {
  it('recusa vazio e só espaços', () => {
    expect(validateRequiredDisplayName('')).not.toBeNull()
    expect(validateRequiredDisplayName('   ')).not.toBeNull()
  })
  it('aceita 1 a 40 e recusa 41', () => {
    expect(validateRequiredDisplayName('A')).toBeNull()
    expect(validateRequiredDisplayName('a'.repeat(40))).toBeNull()
    expect(validateRequiredDisplayName('a'.repeat(41))).not.toBeNull()
  })
})

describe('validateAvatarFile', () => {
  it('aceita jpg, png e webp até 2 MB', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      expect(validateAvatarFile({ type, size: 1000 })).toBeNull()
    }
    expect(validateAvatarFile({ type: 'image/png', size: 2 * 1024 * 1024 })).toBeNull()
  })
  it('recusa outros tipos e arquivos maiores que 2 MB', () => {
    expect(validateAvatarFile({ type: 'image/gif', size: 10 })).not.toBeNull()
    expect(validateAvatarFile({ type: 'application/pdf', size: 10 })).not.toBeNull()
    expect(validateAvatarFile({ type: 'image/png', size: 2 * 1024 * 1024 + 1 })).not.toBeNull()
  })
})
