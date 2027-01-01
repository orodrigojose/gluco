import { useEffect, useRef, useState } from 'react';
import { Check, Moon, Sun, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import type { CreateGlucosePayload, GlucoseRepository } from '../../application/readings';
import type { AppSettings, Theme } from '../../application/settings';
import type { ProfileStore } from '../../application/profile';
import { AddReadingModal } from '../components/AddReadingModal';
import { Brand } from '../components/Brand';
import { DiarySkeleton } from '../components/DiarySkeleton';
import { useContentReveal } from '../hooks/useContentReveal';
import { useGlucoseReadings } from '../hooks/useGlucoseReadings';
import { DIARY_PATH, diaryPath, matchDiaryPage } from '../routes';
import { transitionTheme, useDiaryNavigation } from '../navigationMotion';
import type { DashboardContext } from './DashboardPages';
import './Dashboard.css';

const NAV_ITEMS = [
  { page: 'today', label: 'Hoje' },
  { page: 'history', label: 'Histórico' },
  { page: 'metrics', label: 'Métricas' },
  { page: 'profile', label: 'Perfil' },
] as const;

interface DashboardProps {
  repository: GlucoseRepository;
  settings: AppSettings;
  profileStore: ProfileStore;
  onLogout: () => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export function Dashboard({ repository, settings, profileStore, onLogout, theme, onThemeChange }: DashboardProps) {
  const { transitionLink } = useDiaryNavigation();
  const { pathname } = useLocation();
  const page = matchDiaryPage(pathname);
  const activeIndex = NAV_ITEMS.findIndex((item) => item.page === page);
  const view = NAV_ITEMS[activeIndex];
  // The central action occupies a separate slot in the mobile dock.
  const dockIndex = activeIndex >= 2 ? activeIndex + 1 : activeIndex;
  const themeLabel = theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro';
  const [profile] = useState(() => profileStore.load(settings.userEmail));
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const main = useRef<HTMLElement>(null);
  const { records, hasLoaded, loading, error, refresh } = useGlucoseReadings(repository, settings);
  const isProfile = page === 'profile';
  const showSkeleton = loading && !hasLoaded && !isProfile;
  const updating = loading && hasLoaded && !isProfile;
  useContentReveal(main, pathname, isProfile || hasLoaded);
  const loadedMessage = `${records.length} ${records.length === 1 ? 'leitura carregada' : 'leituras carregadas'}.`;

  useEffect(() => {
    if (!successToast) return;
    const timeout = window.setTimeout(() => setSuccessToast(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [successToast]);

  async function createReading(payload: CreateGlucosePayload) {
    await repository.create(settings, payload);
    refresh();
    setSuccessToast(true);
  }

  async function deleteReading(id: string) {
    await repository.remove(settings, id);
    refresh();
  }

  function renderNavItem({ page, label }: (typeof NAV_ITEMS)[number], mobile = false) {
    return (
      <NavLink key={page} className="diary-nav-item" to={diaryPath(page)} end={page === 'today'} onClick={transitionLink}>
        {({ isActive }) => (
          <>
            <img src={`/glucolog/${mobile ? 'dock' : 'nav'}-${page}${isActive ? '-active' : ''}.svg`} alt="" />
            <span>{label}</span>
            {!mobile && <img className="nav-indicator" src="/glucolog/nav-chevron.svg" alt="" />}
          </>
        )}
      </NavLink>
    );
  }

  const outletContext: DashboardContext = {
    records,
    hasLoaded,
    profile,
    email: settings.userEmail,
    onAdd: () => setAddModalOpen(true),
    onDelete: deleteReading,
    onLogout,
  };

  return (
    <div className="diary-shell">
      <a className="skip-link" href="#diary-content" onClick={() => main.current?.focus()}>Pular para o conteúdo</a>
      <aside className="diary-sidebar">
        <Link className="diary-brand-link" to={DIARY_PATH} onClick={transitionLink} aria-label="Gluco Log, início"><Brand /></Link>
        <nav aria-label="Navegação principal">
          <p className="section-label">Meu diário</p>
          <span aria-hidden className="nav-pill" style={{ transform: `translateY(calc(${activeIndex * 100}% + ${activeIndex} * var(--nav-gap)))` }} />
          {NAV_ITEMS.map((item) => renderNavItem(item))}
        </nav>
        <button type="button" className="btn-primary sidebar-add" aria-haspopup="dialog" onClick={() => setAddModalOpen(true)}>
          <img src="/glucolog/side-plus.svg" alt="" />Anotar glicemia
        </button>
        <div className="sidebar-footer"><strong className="section-label">Gluco Log</strong><p>Diário pessoal de glicemia</p></div>
      </aside>

      <div className="diary-workspace">
        <header className="diary-topbar">
          <Link className="diary-brand-link mobile-brand" to={DIARY_PATH} onClick={transitionLink} aria-label="Gluco Log, início"><Brand /></Link>
          <div className="diary-breadcrumb">
            <span>Meu diário</span><img src="/glucolog/breadcrumb-chevron.svg" alt="" /><strong>{view?.label}</strong>
          </div>
          <button
            type="button"
            className="theme-toggle"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={(event) => transitionTheme(event.currentTarget, () => onThemeChange(theme === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
          </button>
        </header>

        <main className="diary-main" id="diary-content" tabIndex={-1} ref={main}>
          <div className="diary-stage">
            {!isProfile && (
              <p className="visually-hidden" role="status">
                {updating && 'Atualizando leituras de glicemia…'}
                {showSkeleton && 'Carregando leituras de glicemia…'}
                {!loading && hasLoaded && !error && loadedMessage}
              </p>
            )}

            <div aria-busy={loading && !isProfile}>
              {updating && <span className="diary-refresh" aria-hidden="true" />}
              {!isProfile && error && (
                <div className="api-alert-banner" role="alert">
                  <p><strong>Não foi possível carregar as leituras.</strong> {hasLoaded ? 'Exibindo a última consulta.' : error}</p>
                  <button type="button" className="btn-secondary" onClick={refresh}>Tentar novamente</button>
                </div>
              )}
              {showSkeleton ? <DiarySkeleton page={page} /> : <Outlet context={outletContext} />}
            </div>
          </div>
        </main>
      </div>

      <nav className="diary-dock" aria-label="Navegação principal">
        <span aria-hidden className="nav-pill" style={{ transform: `translateX(${dockIndex * 100}%)` }} />
        {NAV_ITEMS.slice(0, 2).map((item) => renderNavItem(item, true))}
        <button type="button" className="diary-dock-add" aria-label="Anotar glicemia" aria-haspopup="dialog" onClick={() => setAddModalOpen(true)}>
          <span><img src="/glucolog/dock-plus.svg" alt="" /></span>Anotar
        </button>
        {NAV_ITEMS.slice(2).map((item) => renderNavItem(item, true))}
      </nav>

      {addModalOpen && <AddReadingModal onClose={() => setAddModalOpen(false)} onSubmit={createReading} />}
      {successToast && (
        <div className="success-toast">
          <Check aria-hidden="true" size={18} /><strong role="status">Leitura salva.</strong>
          <button type="button" className="icon-button" onClick={() => setSuccessToast(false)} aria-label="Dispensar confirmação"><X aria-hidden="true" size={18} /></button>
        </div>
      )}
    </div>
  );
}
