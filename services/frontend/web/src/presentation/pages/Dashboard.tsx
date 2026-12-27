import { useEffect, useState } from 'react';
import type { CreateGlucosePayload, GlucoseRepository } from '../../application/readings';
import type { AppSettings, Theme } from '../../application/settings';
import { CalendarDays, ChartNoAxesCombined, Check, House, Moon, Plus, Sun, User, X } from 'lucide-react';
import { AddReadingModal } from '../components/AddReadingModal';
import { PageHeader } from '../components/PageHeader';
import { ReadingsLoading } from '../components/ReadingsLoading';
import { useGlucoseReadings } from '../hooks/useGlucoseReadings';
import { TodayView } from './TodayView';
import { WeeklyView } from './WeeklyView';
import { MetricsView } from './MetricsView';
import { ProfileView } from './ProfileView';

const NAV_ITEMS = [
  { key: 'today', label: 'Hoje', Icon: House },
  { key: 'weekly', label: 'Histórico', Icon: CalendarDays },
  { key: 'metrics', label: 'Métricas', Icon: ChartNoAxesCombined },
  { key: 'profile', label: 'Perfil', Icon: User },
] as const;

type TabKey = (typeof NAV_ITEMS)[number]['key'];

interface DashboardProps {
  repository: GlucoseRepository;
  settings: AppSettings;
  onLogout: () => void;
  initialTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export function Dashboard({ repository, settings, onLogout, initialTheme, onThemeChange }: DashboardProps) {
  const [theme, setTheme] = useState(initialTheme);
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const { records, hasLoaded, loadingPhase, error: apiError, refresh: refreshRecords } =
    useGlucoseReadings(repository, settings);
  const loading = loadingPhase !== null;
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const viewTitle = NAV_ITEMS.find(({ key }) => key === activeTab)?.label ?? 'Hoje';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    onThemeChange(theme);
  }, [theme, onThemeChange]);

  useEffect(() => {
    if (!successToast) return;
    const timeoutId = window.setTimeout(() => setSuccessToast(false), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [successToast]);

  const handleCreateReading = async (payload: CreateGlucosePayload) => {
    await repository.create(settings, payload);
    refreshRecords();
    setSuccessToast(true);
  };

  const handleDeleteReading = async (id: string) => {
    await repository.remove(settings, id);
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
      <Icon aria-hidden="true" size={20} />
      <span className="dock-label">{label}</span>
    </button>
  );

  return (
    <div className="gluco-shell">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <span className="app-brand-icon">
              <img src="/gluco.png" alt="" width={34} height={34} />
            </span>
            <span>Glucolog</span>
          </div>
          <nav className="side-nav" aria-label="Navegação principal">
            {NAV_ITEMS.map(renderNavItem)}
            {(activeTab !== 'today' || !hasLoaded) && (
              <button
                type="button"
                className="btn-primary side-action"
                aria-haspopup="dialog"
                onClick={(event) => {
                  event.currentTarget.focus();
                  setAddModalOpen(true);
                }}
              >
                <Plus aria-hidden="true" size={18} />
                Nova leitura
              </button>
            )}
          </nav>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            aria-label={`Mudar para tema ${theme === 'dark' ? 'claro' : 'escuro'}`}
          >
            {theme === 'dark' ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
            <span>{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
          </button>
        </div>
      </header>

      <main id="conteudo" className="main-content" tabIndex={-1}>
        {activeTab !== 'profile' && apiError && !hasLoaded && <PageHeader title={viewTitle} />}
        {activeTab !== 'profile' && apiError && (
          <div className="api-alert-banner" role="alert">
            <p>
              <strong>Não foi possível carregar as leituras.</strong>{' '}
              {hasLoaded ? 'Os dados abaixo são da última consulta.' : 'Tente consultar novamente.'}
            </p>
            <button type="button" className="btn-secondary small" onClick={refreshRecords}>
              Tentar novamente
            </button>
          </div>
        )}

        {activeTab !== 'profile' && (
          <ReadingsLoading
            loading={loading}
            compact={hasLoaded}
            loadedCount={hasLoaded && !apiError ? records.length : null}
            view={activeTab}
          />
        )}

        <div className="view-panel" key={activeTab} aria-busy={loading && activeTab !== 'profile'}>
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

          {activeTab === 'profile' && (
            <ProfileView email={settings.userEmail} onLogout={onLogout} />
          )}
        </div>
      </main>

      <nav className="bottom-dock" aria-label="Navegação principal">
        {NAV_ITEMS.slice(0, 2).map(renderNavItem)}
        <button
          type="button"
          className="dock-action"
          aria-label="Nova leitura"
          aria-haspopup="dialog"
          onClick={(event) => {
            event.currentTarget.focus();
            setAddModalOpen(true);
          }}
        >
          <Plus aria-hidden="true" size={24} />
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
        <div className="success-toast">
          <Check aria-hidden="true" size={18} />
          <strong role="status">Leitura salva.</strong>
          <button
            type="button"
            className="success-toast-close"
            onClick={() => setSuccessToast(false)}
            aria-label="Dispensar confirmação"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
