import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Avatar } from '../../../components/ui/Avatar'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { RadioGroup, type RadioOption } from '../../../components/ui/RadioGroup'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../hooks/authContext'
import { useAvatarUrl } from '../hooks/useAvatarUrl'
import { useMySettings } from '../hooks/useMySettings'
import { removeAvatar, updateMyProfile, uploadAvatar } from '../services/profileService'
import type { PresenceStatus, PresenceVisibility } from '../types/settings.types'
import { validateAvatarFile, validateRequiredDisplayName } from '../validation'

const statusOptions: RadioOption<PresenceStatus>[] = [
  { value: 'online', label: 'Online' },
  { value: 'away', label: 'Ausente' },
  { value: 'busy', label: 'Ocupado' },
  {
    value: 'invisible',
    label: 'Invisível',
    description: 'Você aparece como offline para os outros.',
  },
]

const visibilityOptions: RadioOption<PresenceVisibility>[] = [
  { value: 'everyone', label: 'Todos' },
  { value: 'friends', label: 'Só amigos' },
  { value: 'nobody', label: 'Ninguém' },
]

type Notice = { kind: 'success' | 'error'; text: string } | null

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <h2 className="text-sm font-semibold">{title}</h2>
      {hint && <p className="mb-3 text-xs text-muted">{hint}</p>}
      {!hint && <div className="mb-3" />}
      {children}
    </section>
  )
}

function Message({ notice }: { notice: Notice }) {
  // role="status" faz o leitor de tela anunciar o resultado sem tirar o foco do usuário.
  return (
    <p
      role="status"
      className={
        notice?.kind === 'error' ? 'min-h-4 text-xs text-danger' : 'min-h-4 text-xs text-success'
      }
    >
      {notice?.text}
    </p>
  )
}

/** Configurações da conta (IDN-012, IDN-020, IDN-023). Spec: docs/specs/identity-profile.md */
export default function SettingsPage() {
  const { user, profile, applyProfile } = useAuth()
  const { settings, loading, save } = useMySettings(user?.id ?? null)
  const avatarUrl = useAvatarUrl(profile?.avatar_path)
  const fileInput = useRef<HTMLInputElement>(null)

  const [draftName, setDraftName] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string>()
  const [savingName, setSavingName] = useState(false)
  const [profileNotice, setProfileNotice] = useState<Notice>(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [prefNotice, setPrefNotice] = useState<Notice>(null)

  if (!user || !profile) return null
  const name = draftName ?? profile.display_name

  async function onSaveName(event: FormEvent) {
    event.preventDefault()
    if (!user) return
    const problem = validateRequiredDisplayName(name)
    setNameError(problem ?? undefined)
    if (problem) return
    setSavingName(true)
    setProfileNotice(null)
    try {
      applyProfile(await updateMyProfile(user.id, { display_name: name.trim() }))
      setDraftName(null)
      setProfileNotice({ kind: 'success', text: 'Nome salvo.' })
    } catch {
      setProfileNotice({ kind: 'error', text: 'Não foi possível salvar o nome. Tente de novo.' })
    } finally {
      setSavingName(false)
    }
  }

  async function onPickPhoto(file: File | undefined) {
    if (!file || !user || !profile) return
    const problem = validateAvatarFile(file)
    if (problem) return setProfileNotice({ kind: 'error', text: problem })
    setPhotoBusy(true)
    setProfileNotice(null)
    try {
      applyProfile(await uploadAvatar(user.id, file, profile.avatar_path))
      setProfileNotice({ kind: 'success', text: 'Foto atualizada.' })
    } catch {
      setProfileNotice({ kind: 'error', text: 'Não foi possível enviar a foto. Tente de novo.' })
    } finally {
      setPhotoBusy(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  async function onRemovePhoto() {
    if (!user || !profile?.avatar_path) return
    setPhotoBusy(true)
    setProfileNotice(null)
    try {
      applyProfile(await removeAvatar(user.id, profile.avatar_path))
      setProfileNotice({ kind: 'success', text: 'Foto removida.' })
    } catch {
      setProfileNotice({ kind: 'error', text: 'Não foi possível remover a foto.' })
    } finally {
      setPhotoBusy(false)
    }
  }

  async function onPref(patch: Parameters<typeof save>[0]) {
    setPrefNotice(null)
    const ok = await save(patch)
    setPrefNotice(
      ok
        ? { kind: 'success', text: 'Salvo.' }
        : { kind: 'error', text: 'Não foi possível salvar. Tente de novo.' },
    )
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Configurações</h1>
        <p className="text-sm text-muted">Seu perfil e suas preferências.</p>
      </div>

      <Card title="Perfil">
        <div className="mb-4 flex items-center gap-3">
          <Avatar name={profile.display_name} src={avatarUrl} size="lg" />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              loading={photoBusy}
              onClick={() => fileInput.current?.click()}
            >
              Trocar foto
            </Button>
            {profile.avatar_path && (
              <Button variant="ghost" size="sm" disabled={photoBusy} onClick={onRemovePhoto}>
                Remover foto
              </Button>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Escolher foto de perfil"
              className="sr-only"
              onChange={(e) => void onPickPhoto(e.target.files?.[0])}
            />
          </div>
        </div>
        <p className="mb-4 text-xs text-muted">JPG, PNG ou WebP, até 2 MB.</p>

        <form onSubmit={onSaveName} className="flex flex-col gap-3" noValidate>
          <Input
            label="Nome de exibição"
            value={name}
            maxLength={40}
            error={nameError}
            onChange={(e) => setDraftName(e.target.value)}
          />
          <Input
            label="Nome de usuário"
            value={`@${profile.username}`}
            readOnly
            hint="O nome de usuário não pode ser alterado por enquanto."
          />
          <div className="flex items-center gap-3">
            <Button type="submit" loading={savingName}>
              Salvar nome
            </Button>
            <Message notice={profileNotice} />
          </div>
        </form>
      </Card>

      <Card
        title="Status"
        hint="Por enquanto é só a sua preferência. A presença em tempo real chega numa próxima fase."
      >
        {loading || !settings ? (
          loading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <p className="text-sm text-danger">Não foi possível carregar suas preferências.</p>
          )
        ) : (
          <RadioGroup
            legend="Seu status"
            options={statusOptions}
            value={settings.presence_status}
            onChange={(presence_status) => void onPref({ presence_status })}
          />
        )}
      </Card>

      <Card
        title="Privacidade"
        hint="Quem poderá ver se você está online. Será aplicado quando existirem amigos."
      >
        {loading || !settings ? (
          loading ? (
            <Skeleton className="h-20 w-full" />
          ) : null
        ) : (
          <RadioGroup
            legend="Quem vê minha presença"
            options={visibilityOptions}
            value={settings.presence_visibility}
            onChange={(presence_visibility) => void onPref({ presence_visibility })}
          />
        )}
        <div className="mt-2">
          <Message notice={prefNotice} />
        </div>
      </Card>
    </div>
  )
}
