import { useEffect, useState } from 'react';
import type { AppSettings, CreateGlucosePayload, TabKey } from './types/gluco';
import { glucoApi, loadSettings, saveSettings } from './services/api';
import {
  CalendarNavIcon, ChartNavIcon, PlusIcon, SettingsNavIcon, TodayNavIcon,
} from './components/Icons';
import { AddReadingModal } from './components/AddReadingModal';
import { ReadingsLoading } from './components/ReadingsLoading';
import { TodayView } from './pages/TodayView';
import { WeeklyView } from './pages/WeeklyView';
import { MetricsView } from './pages/MetricsView';
import { SettingsView } from './pages/SettingsView';
import { useGlucoseReadings } from './hooks/useGlucoseReadings';

const NAV_ITEMS = [
  { key: 'today', label: 'Hoje', Icon: TodayNavIcon },
  { key: 'weekly', label: 'Histórico', Icon: CalendarNavIcon },
  { key: 'metrics', label: 'Métricas', Icon: ChartNavIcon },
  { key: 'settings', label: 'Perfil', Icon: SettingsNavIcon },
] as const;

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = window.localStorage.getItem('glucolog-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const { records, hasLoaded, loadingPhase, error: apiError, refresh: refreshRecords } =
    useGlucoseReadings(settings);
  const loading = loadingPhase !== null;
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [successToast, setSuccessToast] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('glucolog-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!successToast) return;
    const timeoutId = window.setTimeout(() => setSuccessToast(false), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [successToast]);

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleCreateReading = async (payload: CreateGlucosePayload) => {
    await glucoApi.create(settings, payload);
    refreshRecords();
    setSuccessToast(true);
  };

  const handleDeleteReading = async (id: string) => {
    await glucoApi.remove(settings, id);
    refreshRecords();
  };

  const renderNavItem = ({ key, label, Icon }: (typeof NAV_ITEMS)[number]) => (
    <button
      key={key}
      type="button"
      className="dock-item"
      aria-current={activeTab === key ? 'page' : undefined}
      onClick={() => {
        if (activeTab === key) return;
        setActiveTab(key);
        window.scrollTo(0, 0);
      }}
    >
      <Icon size={21} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="gluco-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <span className="app-brand-icon">
              <img src="/gluco.png" alt="" width={34} height={34} />
            </span>
            <span>Glucolog</span>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            aria-label={`Mudar para tema ${theme === 'dark' ? 'claro' : 'escuro'}`}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.7 8.7 0 1 0 20.2 15.4Z" /></svg>
            )}
          </button>
        </div>
      </header>

      <main className="main-content">
        {apiError && (
          <div className="api-alert-banner" role="alert">
            <p>
              <strong>Falha ao carregar os registros.</strong> {apiError}
              {hasLoaded && ' Exibindo a última consulta.'}
            </p>
            <button type="button" className="btn-secondary small" onClick={refreshRecords}>
              Tentar novamente
            </button>
          </div>
        )}

        {activeTab !== 'settings' && (
          <ReadingsLoading
            phase={loadingPhase}
            compact={hasLoaded}
            loadedCount={hasLoaded && !apiError ? records.length : null}
          />
        )}

        <div className="view-panel" key={activeTab} aria-busy={loading && activeTab !== 'settings'}>
          {hasLoaded && activeTab === 'today' && (
            <TodayView
              records={records}
              settings={settings}
              onDelete={handleDeleteReading}
              onRefresh={refreshRecords}
              onAdd={() => setAddModalOpen(true)}
              loading={loading}
            />
          )}

          {hasLoaded && activeTab === 'weekly' && (
            <WeeklyView records={records} settings={settings} />
          )}

          {hasLoaded && activeTab === 'metrics' && (
            <MetricsView records={records} settings={settings} />
          )}

          {activeTab === 'settings' && (
            <SettingsView settings={settings} onUpdateSettings={handleUpdateSettings} />
          )}
        </div>
      </main>

      <nav className="bottom-dock" aria-label="Navegação principal">
        {NAV_ITEMS.slice(0, 2).map(renderNavItem)}
        <button
          type="button"
          className="dock-action"
          aria-haspopup="dialog"
          onClick={(event) => {
            event.currentTarget.focus();
            setAddModalOpen(true);
          }}
        >
          <span className="dock-action-icon"><PlusIcon size={23} /></span>
          <span>Nova leitura</span>
        </button>
        {NAV_ITEMS.slice(2).map(renderNavItem)}
      </nav>

      {addModalOpen && (
        <AddReadingModal
          onClose={() => setAddModalOpen(false)}
          onSubmit={handleCreateReading}
        />
      )}

      {successToast && (
        <div className="success-toast" role="status" aria-live="polite">
          <span aria-hidden="true">✓</span>
          <strong>Leitura salva.</strong>
          <button
            type="button"
            className="success-toast-close"
            onClick={() => setSuccessToast(false)}
            aria-label="Dispensar confirmação"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
