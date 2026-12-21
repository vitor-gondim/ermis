/*
 * Validações de formulário. Servem para dar resposta rápida ao usuário.
 * A garantia de verdade está no banco (constraints) e no Supabase Auth, nunca aqui.
 * Cada função devolve a mensagem de erro, ou null quando está tudo certo.
 */

export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/
export const PASSWORD_MIN_LENGTH = 8
export const DISPLAY_NAME_MAX_LENGTH = 40

export function normalizeUsername(value: string) {
  return value.trim().toLowerCase()
}

export function validateUsername(value: string): string | null {
  const username = normalizeUsername(value)
  if (!username) return 'Escolha um username.'
  if (username.length < 3) return 'O username precisa ter pelo menos 3 caracteres.'
  if (username.length > 20) return 'O username pode ter no máximo 20 caracteres.'
  if (!USERNAME_REGEX.test(username)) return 'Use apenas letras, números e _ (sem espaços).'
  return null
}

export function validateEmail(value: string): string | null {
  const email = value.trim()
  if (!email) return 'Informe seu e-mail.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Esse e-mail não parece válido.'
  return null
}

export function validatePassword(value: string): string | null {
  if (!value) return 'Informe sua senha.'
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`
  }
  return null
}

/** Nome de exibição é opcional no cadastro: vazio é aceito (usaremos o username). */
export function validateDisplayName(value: string): string | null {
  if (value.trim().length > DISPLAY_NAME_MAX_LENGTH) {
    return `O nome pode ter no máximo ${DISPLAY_NAME_MAX_LENGTH} caracteres.`
  }
  return null
}

/** Nome de exibição na tela de Configurações: aqui ele não pode ficar vazio. */
export function validateRequiredDisplayName(value: string): string | null {
  if (value.trim().length === 0) return 'Informe um nome de exibição.'
  return validateDisplayName(value)
}

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const AVATAR_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

/** Confere tipo e tamanho da foto antes de enviar. O bucket repete essas regras no servidor. */
export function validateAvatarFile(file: { type: string; size: number }): string | null {
  if (!(file.type in AVATAR_TYPES)) return 'Use uma imagem JPG, PNG ou WebP.'
  if (file.size > AVATAR_MAX_BYTES) return 'A imagem pode ter no máximo 2 MB.'
  return null
}
