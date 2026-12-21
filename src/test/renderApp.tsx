import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { App } from '../app/App'
import { ThemeProvider } from '../app/providers/ThemeProvider'
import { AuthProvider } from '../modules/identity'

/** Renderiza o app completo (tema, rotas, autenticação) numa rota inicial. */
export function renderApp(path = '/', state?: unknown) {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[{ pathname: path, state }]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>,
  )
}
