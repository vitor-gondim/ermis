import { Avatar } from '../../components/ui/Avatar'
import { useAuth } from '../../modules/identity'
import { mockFriends, mockSpaces } from '../mocks/mockData'

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  )
}

/** Home / Your Overview (spec 2.7), versão curta. Todos os dados são de exemplo. */
export default function HomePage() {
  const { profile } = useAuth()
  const online = mockFriends.filter((f) => f.status !== 'offline')

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {profile ? `Olá, ${profile.display_name}` : 'Olá'}
        </h1>
        <p className="text-sm text-muted">
          Seu perfil é real. Amigos e Spaces abaixo ainda são exemplos fictícios.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Amigos online (exemplo)">
          <ul className="flex flex-col gap-2">
            {online.map((friend) => (
              <li key={friend.id} className="flex items-center gap-2.5">
                <Avatar name={friend.name} status={friend.status} size="sm" />
                <span className="text-sm">{friend.name}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Spaces recentes (exemplo)">
          <ul className="flex flex-col gap-2">
            {mockSpaces.map((space) => (
              <li key={space.id} className="text-sm">
                {space.name}
                <span className="ml-2 text-xs text-muted">{space.channels.length} canais</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
