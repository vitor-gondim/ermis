import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import { App } from './app/App'
import ConfigMissingPage from './app/pages/ConfigMissingPage'
import { ThemeProvider } from './app/providers/ThemeProvider'
import { AuthProvider } from './modules/identity'
import { isSupabaseConfigured } from './services/supabase/client'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      {isSupabaseConfigured ? (
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      ) : (
        <ConfigMissingPage />
      )}
    </ThemeProvider>
  </StrictMode>,
)
