import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { FullScreenLoading } from '../../../components/shared/FullScreenLoading'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { useAuth } from '../hooks/authContext'
import { updatePassword } from '../services/authService'
import { validatePassword } from '../validation'
import { AuthLayout } from './AuthLayout'
import { FormMessage } from './FormMessage'

const linkClass = 'text-fg underline underline-offset-4'

/**
 * Destino do link do e-mail de recuperação. O Supabase troca o link por uma sessão temporária;
 * sem sessão, o link é inválido ou expirou.
 */
export default function ResetPasswordPage() {
  const { status } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (status === 'loading') return <FullScreenLoading />

  if (status === 'unauthenticated') {
    return (
      <AuthLayout
        title="Link inválido"
        footer={
          <Link to="/forgot-password" className={linkClass}>
            Pedir um novo link
          </Link>
        }
      >
        <FormMessage tone="error">Este link de recuperação é inválido ou já expirou.</FormMessage>
      </AuthLayout>
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next = {
      password: validatePassword(password) ?? undefined,
      confirm: confirm === password ? undefined : 'As senhas não são iguais.',
    }
    setErrors(next)
    setFormError(null)
    if (next.password || next.confirm) return

    setSubmitting(true)
    const result = await updatePassword(password)
    setSubmitting(false)
    if (!result.ok) {
      setFormError(result.message)
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <AuthLayout title="Nova senha" subtitle="Escolha uma senha nova para sua conta.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <FormMessage tone="error">{formError}</FormMessage>}
        <Input
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint="Mínimo de 8 caracteres."
        />
        <Input
          label="Repita a nova senha"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        <Button type="submit" loading={submitting}>
          Salvar senha
        </Button>
      </form>
    </AuthLayout>
  )
}
