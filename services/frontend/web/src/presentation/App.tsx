import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { sessionExpiresAt } from '../application/account';
import type { AccountGateway } from '../application/account';
import type { ProfileStore } from '../application/profile';
import type { GlucoseRepository } from '../application/readings';
import type { AppSettings, Theme } from '../application/settings';
import { LandingView } from './pages/LandingView';
import { LoginView } from './pages/login/LoginView';
import { DIARY_PATH, diaryReturnPath, HOME_PATH, legacyDiaryPaths, LOGIN_PATH, matchDiaryPage } from './routes';
import { DiaryBootSkeleton } from './components/DiarySkeleton';

const DashboardRoute = lazy(() => import('./pages/DashboardRoute'));

interface AppProps {
  accountGateway: AccountGateway;
  initialSettings: AppSettings;
  profileStore: ProfileStore;
  createRepository: (onUnauthorized: () => void) => GlucoseRepository;
  initialTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export function App({ accountGateway, initialSettings, profileStore, createRepository, initialTheme, onThemeChange }: AppProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [theme, setTheme] = useState(initialTheme);
  const navigate = useNavigate();
  const location = useLocation();
  const expiresAt = sessionExpiresAt(settings.token);
  const hasSession = settings.token !== null;

  const clearSession = useCallback((token: string | null) => {
    setSettings((current) => current.token === token ? initialSettings : current);
  }, [initialSettings]);

  const repository = useMemo(
    () => createRepository(() => clearSession(settings.token)),
    [createRepository, clearSession, settings.token],
  );

  function logout() {
    clearSession(settings.token);
    void navigate(LOGIN_PATH, { replace: true });
  }

  useEffect(() => {
    if (!settings.token) return;
    let timeout: number;
    function checkExpiration() {
      window.clearTimeout(timeout);
      const remaining = expiresAt - Date.now();
      if (remaining <= 0) clearSession(settings.token);
      else timeout = window.setTimeout(checkExpiration, Math.min(remaining, 2_147_483_647));
    }
    checkExpiration();
    window.addEventListener('pageshow', checkExpiration);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('pageshow', checkExpiration);
    };
  }, [expiresAt, clearSession, settings.token]);

  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname, location.hash]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    onThemeChange(theme);
  }, [theme, onThemeChange]);

  return (
    <Routes>
      <Route path={HOME_PATH} element={hasSession ? <Navigate to={DIARY_PATH} replace /> : <LandingView />} />
      <Route path="/index.html" element={<Navigate to={HOME_PATH} replace />} />
      <Route path={LOGIN_PATH} element={hasSession
        ? <Navigate to={diaryReturnPath(location.state)} replace />
        : <LoginView accountGateway={accountGateway} initialSettings={initialSettings} onLogin={setSettings} />} />
      {legacyDiaryPaths.map(({ from, to }) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
      <Route path={`${DIARY_PATH}/*`} element={hasSession
        ? (
          <Suspense fallback={<DiaryBootSkeleton page={matchDiaryPage(location.pathname)} />}>
            <DashboardRoute key={settings.userEmail} repository={repository} settings={settings}
              profileStore={profileStore} onLogout={logout} theme={theme} onThemeChange={setTheme} />
          </Suspense>
        )
        : <Navigate to={LOGIN_PATH} state={{ from: location.pathname }} replace />} />
      <Route path="*" element={<Navigate to={HOME_PATH} replace />} />
    </Routes>
  );
}
