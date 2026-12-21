import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { signUp } from '../services/authService'
import {
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateUsername,
} from '../validation'
import { AuthLayout } from './AuthLayout'
import { FormMessage } from './FormMessage'

const linkClass = 'text-fg underline underline-offset-4'

type Field = 'email' | 'username' | 'displayName' | 'password'

export default function SignUpPage() {
  const [values, setValues] = useState({ email: '', username: '', displayName: '', password: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const set = (field: Field) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }))

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next: Partial<Record<Field, string>> = {
      email: validateEmail(values.email) ?? undefined,
      username: validateUsername(values.username) ?? undefined,
      displayName: validateDisplayName(values.displayName) ?? undefined,
      password: validatePassword(values.password) ?? undefined,
    }
    setErrors(next)
    setFormError(null)
    if (Object.values(next).some(Boolean)) return

    setSubmitting(true)
    const result = await signUp(values)
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.message)
      return
    }
    // Com confirmação de e-mail ligada não há sessão ainda: avisamos o usuário.
    // Sem confirmação, a sessão já existe e <GuestOnly> redireciona sozinho.
    if (result.needsEmailConfirmation) setSentTo(values.email.trim())
  }

  if (sentTo) {
    return (
      <AuthLayout
        title="Confirme seu e-mail"
        footer={
          <Link to="/login" className={linkClass}>
            Voltar para o login
          </Link>
        }
      >
        <FormMessage tone="success">
          Se o cadastro for possível, enviamos um link de confirmação para {sentTo}. Abra o e-mail e
          clique no link para ativar sua conta.
        </FormMessage>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Criar conta"
      footer={
        <>
          Já tem conta?{' '}
          <Link to="/login" className={linkClass}>
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <FormMessage tone="error">{formError}</FormMessage>}
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set('email')}
          error={errors.email}
        />
        <Input
          label="Username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={values.username}
          onChange={set('username')}
          error={errors.username}
          hint="3 a 20 caracteres: letras, números e _. Não poderá ser alterado depois."
        />
        <Input
          label="Nome de exibição (opcional)"
          autoComplete="nickname"
          value={values.displayName}
          onChange={set('displayName')}
          error={errors.displayName}
        />
        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          hint="Mínimo de 8 caracteres."
        />
        <Button type="submit" loading={submitting}>
          Criar conta
        </Button>
      </form>
    </AuthLayout>
  )
}
