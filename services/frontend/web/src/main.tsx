import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './presentation/styles/global.css'
import { sessionExpiresAt } from './application/account'
import { accountGateway, createGlucoseRepository } from './infrastructure/http/glucoApi'
import { settingsStore } from './infrastructure/storage/settingsStore'
import { loadTheme, saveTheme } from './infrastructure/storage/themeStorage'
import { DashboardRoute } from './presentation/pages/DashboardRoute'
import { LoginView } from './presentation/pages/login/LoginView'

const isLoginPage = window.location.pathname.replace(/\/$/, '') === '/login'
const initialTheme = loadTheme() ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
const settings = settingsStore.load()
const expiresAt = sessionExpiresAt(settings.token)
const hasSession = expiresAt > Date.now()

document.documentElement.dataset.theme = initialTheme

function logout() {
  const current = settingsStore.load()
  if (current.token && current.token !== settings.token) {
    window.location.reload()
    return
  }
  if (current.token) settingsStore.save({ ...current, token: null, userEmail: '' })
  window.location.replace('/login')
}

function checkExpiration() {
  const remaining = expiresAt - Date.now()
  if (remaining <= 0) {
    logout()
    return
  }
  window.setTimeout(checkExpiration, Math.min(remaining, 2_147_483_647))
}

if (isLoginPage && hasSession) {
  window.location.replace('/')
} else if (!isLoginPage && !hasSession) {
  logout()
} else {
  if (hasSession) {
    checkExpiration()
    const checkStoredSession = () => {
      if (settingsStore.load().token !== settings.token) logout()
    }
    window.addEventListener('storage', checkStoredSession)
    window.addEventListener('pageshow', checkStoredSession)
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {isLoginPage
        ? <LoginView accountGateway={accountGateway} settingsStore={settingsStore} />
        : (
          <DashboardRoute
            repository={createGlucoseRepository(logout)}
            settings={settings}
            onLogout={logout}
            initialTheme={initialTheme}
            onThemeChange={saveTheme}
          />
        )}
    </StrictMode>,
  )
}
