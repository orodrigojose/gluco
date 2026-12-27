import { PageHeader } from './PageHeader';
import './ReadingsLoading.css';

const titles = { today: 'Hoje', weekly: 'Histórico', metrics: 'Métricas' } as const;

interface ReadingsLoadingProps {
  view: keyof typeof titles;
  loading: boolean;
  compact: boolean;
  loadedCount: number | null;
}

export function ReadingsLoading({ view, loading, compact, loadedCount }: ReadingsLoadingProps) {
  const loadedMessage = loadedCount === null
    ? ''
    : `${loadedCount} ${loadedCount === 1 ? 'leitura carregada' : 'leituras carregadas'}.`;

  return (
    <>
      <p className="visually-hidden" role="status">
        {loading ? 'Carregando leituras de glicemia.' : loadedMessage}
      </p>
      {loading && !compact && (
        <div className="page-stack readings-loading">
          <PageHeader title={titles[view]} description="Carregando leituras de glicemia…" />
          <div className={view === 'today' ? 'loading-snapshot' : 'loading-snapshot loading-chart'} aria-hidden="true">
            <div className="loading-block loading-primary">
              <span className="loading-line" />
              <span className="loading-value" />
              <span className="loading-line loading-short" />
            </div>
            {view === 'today' && (
              <div className="loading-block">
                <span className="loading-line" />
                <span className="loading-line loading-short" />
                <span className="loading-line" />
              </div>
            )}
          </div>
          <div className="loading-block loading-table" aria-hidden="true">
            <span className="loading-line" />
            <span className="loading-line" />
            <span className="loading-line" />
          </div>
        </div>
      )}
    </>
  );
}
