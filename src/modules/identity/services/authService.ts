import { supabase } from '../../../services/supabase/client'
import { normalizeUsername } from '../validation'

export type AuthResult<T = object> = ({ ok: true } & T) | { ok: false; message: string }

interface SupabaseLikeError {
  code?: string
  message?: string
  status?: number
}

/**
 * Traduz erros do Supabase Auth para mensagens que o usuário entende.
 * Nunca mostramos o texto técnico na tela e nunca revelamos se um e-mail existe.
 */
export function translateAuthError(error: SupabaseLikeError): string {
  const code = error.code ?? ''
  const message = error.message ?? ''

  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return 'E-mail ou senha incorretos.'
  }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(message)) {
    return 'Confirme seu e-mail antes de entrar. Procure o link na sua caixa de entrada.'
  }
  if (code === 'weak_password') {
    return 'Essa senha é fraca demais. Tente uma mais longa ou menos previsível.'
  }
  if (
    error.status === 429 ||
    code === 'over_request_rate_limit' ||
    code === 'over_email_send_rate_limit'
  ) {
    return 'Muitas tentativas. Aguarde um pouco e tente de novo.'
  }
  // A trigger do banco falha quando o username já existe ou é inválido (ver migration).
  if (/database error saving new user/i.test(message)) {
    return 'Esse username já está em uso ou é inválido. Tente outro.'
  }
  if (code === 'user_already_exists' || /already registered/i.test(message)) {
    return 'Não foi possível criar a conta com esses dados.'
  }
  return 'Algo deu errado. Tente novamente em instantes.'
}

export interface SignUpInput {
  email: string
  password: string
  username: string
  displayName: string
}

export async function signUp(
  input: SignUpInput,
): Promise<AuthResult<{ needsEmailConfirmation: boolean }>> {
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // Lidos pela trigger handle_new_user para criar o perfil.
      data: {
        username: normalizeUsername(input.username),
        display_name: input.displayName.trim(),
      },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  })
  if (error) return { ok: false, message: translateAuthError(error) }
  // Sem sessão = o Supabase está exigindo confirmação de e-mail.
  return { ok: true, needsEmailConfirmation: !data.session }
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) return { ok: false, message: translateAuthError(error) }
  return { ok: true }
}

export async function signOut(): Promise<AuthResult> {
  const { error } = await supabase.auth.signOut()
  if (error) return { ok: false, message: translateAuthError(error) }
  return { ok: true }
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) return { ok: false, message: translateAuthError(error) }
  return { ok: true }
}

export async function updatePassword(newPassword: string): Promise<AuthResult> {
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) return { ok: false, message: translateAuthError(error) }
  return { ok: true }
}
