import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { requestPasswordReset } from '../services/authService'
import { validateEmail } from '../validation'
import { AuthLayout } from './AuthLayout'
import { FormMessage } from './FormMessage'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const validation = validateEmail(email) ?? undefined
    setError(validation)
    setFormError(null)
    if (validation) return

    setSubmitting(true)
    const result = await requestPasswordReset(email)
    setSubmitting(false)
    if (!result.ok) {
      setFormError(result.message)
      return
    }
    setSent(true)
  }

  return (
    <AuthLayout
      title="Recuperar senha"
      subtitle="Enviaremos um link para você criar uma nova senha."
      footer={
        <Link to="/login" className="text-fg underline underline-offset-4">
          Voltar para o login
        </Link>
      }
    >
      {sent ? (
        // Mesma resposta exista a conta ou não: não revelamos quais e-mails estão cadastrados.
        <FormMessage tone="success">
          Se houver uma conta com esse e-mail, enviamos um link de recuperação. Confira também a
          caixa de spam.
        </FormMessage>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {formError && <FormMessage tone="error">{formError}</FormMessage>}
          <Input
            label="E-mail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <Button type="submit" loading={submitting}>
            Enviar link
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
