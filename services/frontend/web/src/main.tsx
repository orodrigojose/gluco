import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import './presentation/styles/global.css'
import './presentation/styles/motion.css'
import { accountGateway, createGlucoseRepository } from './infrastructure/http/glucoApi'
import { profileStore } from './infrastructure/storage/profileStore'
import { loadInitialSettings } from './infrastructure/storage/settingsStore'
import { loadTheme, saveTheme } from './infrastructure/storage/themeStorage'
import { App } from './presentation/App'
import { initializeInstall } from './presentation/installApp'
import { InstallThanks } from './presentation/components/InstallThanks'

initializeInstall()
const initialSettings = loadInitialSettings()
const initialTheme = loadTheme() ?? 'light'
document.documentElement.dataset.theme = initialTheme

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <App accountGateway={accountGateway} createRepository={createGlucoseRepository}
        profileStore={profileStore} initialSettings={initialSettings} initialTheme={initialTheme} onThemeChange={saveTheme} />
      <InstallThanks />
    </BrowserRouter>
  </StrictMode>,
)
