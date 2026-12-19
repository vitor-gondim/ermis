import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { AppShell } from './layouts/AppShell'

// Cada página vira um "pedaço" separado do JavaScript, baixado só quando abrimos a rota (spec 12.1).
const HomePage = lazy(() => import('./pages/HomePage'))
const MessagesPage = lazy(() => import('./pages/MessagesPage'))
const SpacesPage = lazy(() => import('./pages/SpacesPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
// Vitrine do design system: existe somente no ambiente de desenvolvimento.
const DesignSystemPage = import.meta.env.DEV ? lazy(() => import('./pages/DesignSystemPage')) : null

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="spaces" element={<SpacesPage />} />
        {DesignSystemPage && <Route path="design-system" element={<DesignSystemPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
