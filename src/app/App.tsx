import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { FullScreenLoading } from '../components/shared/FullScreenLoading'
import { AppShell } from './layouts/AppShell'
import { GuestOnly } from './routes/GuestOnly'
import { RequireAuth } from './routes/RequireAuth'

// Cada página vira um "pedaço" separado do JavaScript, baixado só quando abrimos a rota (spec 12.1).
const HomePage = lazy(() => import('./pages/HomePage'))
const MessagesPage = lazy(() => import('./pages/MessagesPage'))
const SpacesPage = lazy(() => import('./pages/SpacesPage'))
const SettingsPage = lazy(() => import('../modules/identity/components/SettingsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const LoginPage = lazy(() => import('../modules/identity/components/LoginPage'))
const SignUpPage = lazy(() => import('../modules/identity/components/SignUpPage'))
const ForgotPasswordPage = lazy(() => import('../modules/identity/components/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../modules/identity/components/ResetPasswordPage'))
// Vitrine do design system: existe somente no ambiente de desenvolvimento.
const DesignSystemPage = import.meta.env.DEV ? lazy(() => import('./pages/DesignSystemPage')) : null

export function App() {
  return (
    <Suspense fallback={<FullScreenLoading />}>
      <Routes>
        {/* Só visitantes: quem já está logado é levado ao app. */}
        <Route element={<GuestOnly />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignUpPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Destino do link do e-mail: a própria página decide se o link é válido. */}
        <Route path="reset-password" element={<ResetPasswordPage />} />

        {/* Área logada. */}
        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="spaces" element={<SpacesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            {DesignSystemPage && <Route path="design-system" element={<DesignSystemPage />} />}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
