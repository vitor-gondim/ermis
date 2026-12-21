import { TriangleAlert } from 'lucide-react'

/** Mostrada quando o .env.local não existe ou está incompleto. Só aparece para quem desenvolve. */
export default function ConfigMissingPage() {
  return (
    <main className="mx-auto flex min-h-full max-w-xl flex-col justify-center gap-4 p-6">
      <TriangleAlert className="size-8 text-warning" aria-hidden="true" />
      <h1 className="text-xl font-semibold">Falta configurar o Supabase</h1>
      <p className="text-sm text-muted">
        O Ermis não encontrou as chaves do seu projeto Supabase. Siga estes passos:
      </p>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        <li>
          Copie o arquivo <code className="font-mono">.env.example</code> para{' '}
          <code className="font-mono">.env.local</code>.
        </li>
        <li>
          Preencha <code className="font-mono">VITE_SUPABASE_URL</code> e{' '}
          <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> com os valores do painel
          do Supabase (botão Connect).
        </li>
        <li>Pare o servidor (Ctrl+C) e rode de novo: npm run dev.</li>
      </ol>
      <p className="text-sm text-muted">Nunca use a secret key / service_role aqui.</p>
    </main>
  )
}
