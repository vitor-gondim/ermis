import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { signIn } from '../services/authService'
import { validateEmail } from '../validation'
import { AuthLayout } from './AuthLayout'
import { FormMessage } from './FormMessage'

const linkClass = 'text-fg underline underline-offset-4'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next = {
      email: validateEmail(email) ?? undefined,
      // No login só exigimos que a senha exista: a regra de tamanho vale para criar conta.
      password: password ? undefined : 'Informe sua senha.',
    }
    setErrors(next)
    setFormError(null)
    if (next.email || next.password) return

    setSubmitting(true)
    const result = await signIn(email, password)
    setSubmitting(false)
    // Em caso de sucesso, a sessão muda e <GuestOnly> redireciona sozinho.
    if (!result.ok) setFormError(result.message)
  }

  return (
    <AuthLayout
      title="Entrar no Ermis"
      subtitle="Connect. Create. Achieve."
      footer={
        <>
          Não tem conta?{' '}
          <Link to="/signup" className={linkClass}>
            Cadastre-se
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Input
          label="Senha"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Button type="submit" loading={submitting}>
          Entrar
        </Button>
        <Link to="/forgot-password" className={`${linkClass} text-center text-sm`}>
          Esqueci minha senha
        </Link>
      </form>
    </AuthLayout>
  )
}
