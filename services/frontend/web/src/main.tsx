import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './presentation/styles/global.css'
import { accountGateway, glucoseRepository } from './infrastructure/http/glucoApi'
import { settingsStore } from './infrastructure/storage/settingsStore'
import { loadTheme, saveTheme } from './infrastructure/storage/themeStorage'
import { Dashboard } from './presentation/pages/Dashboard'
import { LoginView } from './presentation/pages/login/LoginView'

const isLoginPage = window.location.pathname.replace(/\/$/, '') === '/login'
const initialTheme = loadTheme() ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
document.documentElement.dataset.theme = initialTheme

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isLoginPage
      ? <LoginView />
      : (
        <Dashboard
          accountGateway={accountGateway}
          repository={glucoseRepository}
          settingsStore={settingsStore}
          initialTheme={initialTheme}
          onThemeChange={saveTheme}
        />
      )}
  </StrictMode>,
)
