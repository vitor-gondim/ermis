import { Plus, Settings } from 'lucide-react'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { IconButton } from '../../components/ui/IconButton'
import { Input } from '../../components/ui/Input'
import { Skeleton } from '../../components/ui/Skeleton'

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xs font-semibold tracking-wide text-muted uppercase">{title}</h2>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  )
}

const swatches = [
  'canvas',
  'surface',
  'raised',
  'line',
  'fg',
  'muted',
  'accent',
  'success',
  'warning',
  'danger',
]

/** Página de desenvolvimento (não vai para produção): mostra todos os componentes e estados. */
export default function DesignSystemPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">Design System</h1>

      <Block title="Cores (tokens)">
        {swatches.map((name) => (
          <div key={name} className="flex flex-col items-center gap-1 text-xs text-muted">
            <span
              className="size-10 rounded-md border border-line"
              style={{ background: `var(--${name})` }}
            />
            {name}
          </div>
        ))}
      </Block>

      <Block title="Button">
        <Button>Primário</Button>
        <Button variant="secondary">Secundário</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Perigo</Button>
        <Button size="sm">Pequeno</Button>
        <Button loading>Carregando</Button>
        <Button disabled>Desabilitado</Button>
      </Block>

      <Block title="IconButton">
        <IconButton aria-label="Adicionar" icon={<Plus />} />
        <IconButton aria-label="Configurações" icon={<Settings />} aria-pressed />
        <IconButton aria-label="Desabilitado" icon={<Plus />} disabled />
      </Block>

      <Block title="Avatar e presença">
        <Avatar name="Ana Souza" status="online" />
        <Avatar name="Bruno Lima" status="busy" />
        <Avatar name="Carla Dias" status="away" />
        <Avatar name="Diego Ramos" status="offline" />
        <Avatar name="Eva" size="lg" />
      </Block>

      <Block title="Input">
        <Input
          label="Nome de exibição"
          placeholder="Como quer ser chamado"
          hint="Aparece no seu perfil."
        />
        <Input label="Username" defaultValue="ab" error="Use pelo menos 3 caracteres." />
        <Input label="Desabilitado" disabled placeholder="Indisponível" />
      </Block>

      <Block title="Badge">
        <Badge>3</Badge>
        <Badge tone="accent">Novo</Badge>
        <Badge tone="danger">12</Badge>
      </Block>

      <Block title="Skeleton (carregamento)">
        <Skeleton className="size-9 rounded-full" />
        <Skeleton className="h-4 w-48" />
      </Block>
    </div>
  )
}
