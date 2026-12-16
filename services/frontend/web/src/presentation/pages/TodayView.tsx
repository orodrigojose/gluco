import { useEffect, useRef, useState } from 'react';
import type { AppSettings } from '../../application/settings';
import type { GlucoseRecord } from '../../domain/glucose';
import {
  ALL_MEAL_PERIODS,
  computePeriodStats,
  latestGlucoseReading,
  mealGlucose,
  toDayKey,
} from '../../domain/glucoseStatistics';
import {
  MEAL_META,
  formatFullDate,
  formatInsulinUnits,
  formatTime,
  getGlucoseStatus,
} from '../glucoseFormatter';
import { PlusIcon, RefreshIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import { ReadingTable } from '../components/ReadingTable';
import './TodayView.css';

interface TodayViewProps {
  records: GlucoseRecord[];
  settings: AppSettings;
  onDelete: (id: string) => Promise<void>;
  onRefresh: () => void;
  onAdd: () => void;
  loading: boolean;
}

export function TodayView({ records, settings, onDelete, onRefresh, onAdd, loading }: TodayViewProps) {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const today = new Date();
  const todayKey = toDayKey(today);
  const todayRecords = records
    .filter((record) => toDayKey(record.createdAt) === todayKey)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const stats = computePeriodStats(todayRecords, settings.targetMin, settings.targetMax);
  const latest = latestGlucoseReading(todayRecords);
  const latestStatus = latest
    ? getGlucoseStatus(latest.value, settings.targetMin, settings.targetMax)
    : null;

  const recommendation = todayRecords.find((record) => record.recommendation?.trim());
  const hasRecommendation = recommendation !== undefined;
  const goalPercent = Math.min(100, Math.round(100 * stats.count / Math.max(1, settings.dailyGoal)));

  useEffect(() => {
    if (!page.current || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute('data-revealed', '');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -12px 0px' });

    page.current.querySelectorAll('[data-today-reveal]:not([data-revealed])')
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [hasRecommendation]);

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    try {
      await onDelete(id);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Falha ao excluir a leitura.');
    }
  };

  return (
    <div className="page-stack today-page" ref={page}>
      <PageHeader title="Hoje" description={formatFullDate(today)}>
        <button className="btn-secondary" type="button" onClick={onRefresh} disabled={loading}>
          <span className={loading ? 'refresh-icon is-refreshing' : 'refresh-icon'}>
            <RefreshIcon size={16} />
          </span>
          <span>{loading ? 'Atualizando…' : 'Atualizar'}</span>
        </button>
        <button className="btn-primary today-add-button" aria-haspopup="dialog" type="button" onClick={(event) => {
          event.currentTarget.focus();
          onAdd();
        }}>
          <PlusIcon size={17} />
          Registrar glicemia
        </button>
      </PageHeader>

      <section className="today-summary" aria-labelledby="today-glucose-title" data-today-reveal>
        <div className="today-reading">
          <h2 id="today-glucose-title">Última glicemia</h2>
          <p className="today-reading-number">
            <strong key={latest?.value ?? 'empty'}>{latest?.value ?? '—'}</strong>
            {latest && <span>mg/dL</span>}
          </p>
          {latest && latestStatus ? (
            <p className="today-reading-meta">
              <time dateTime={latest.createdAt}>{formatTime(latest.createdAt)}</time>
              <span aria-hidden="true">·</span>
              <span style={{ color: latestStatus.color }}>{latestStatus.label}</span>
            </p>
          ) : <p className="today-reading-meta">Aguardando a primeira leitura de hoje</p>}
        </div>
        <dl className="today-overview">
          <div>
            <dt>Média do dia</dt>
            <dd><strong>{stats.count ? stats.average : '—'}</strong>{stats.count > 0 && ' mg/dL'}</dd>
          </div>
          <div>
            <dt>Leituras na faixa</dt>
            <dd><strong>{stats.count ? `${stats.inRangePercent}%` : '—'}</strong></dd>
          </div>
          <div className="today-goal">
            <dt>Meta de leituras</dt>
            <dd><strong>{stats.count}</strong> de {settings.dailyGoal}</dd>
            <dd className="today-goal-progress">
              <progress aria-label="Progresso da meta de leituras de hoje" max={100} value={goalPercent} />
            </dd>
          </div>
        </dl>
      </section>

      {recommendation && (
        <section className="today-suggestion" aria-labelledby="today-suggestion-title" data-today-reveal>
          <img src={`${import.meta.env.BASE_URL}mascots/4.png`} alt="" width="36" height="36" />
          <div className="today-suggestion-content">
            <div className="today-suggestion-heading">
              <h2 id="today-suggestion-title">Sugestão da IA</h2>
              <time dateTime={recommendation.createdAt}>{formatTime(recommendation.createdAt)}</time>
            </div>
            <p>{recommendation.recommendation?.trim()}</p>
          </div>
        </section>
      )}

      <section className="card-surface" aria-labelledby="today-meals-title" data-today-reveal>
        <h2 id="today-meals-title">Refeições de hoje</h2>
        <table className="reading-table meal-table" aria-labelledby="today-meals-title">
          <thead>
            <tr>
              <th scope="col">Refeição</th>
              <th scope="col">Antes</th>
              <th scope="col">Depois</th>
              <th scope="col">Insulina</th>
            </tr>
          </thead>
          <tbody>
            {ALL_MEAL_PERIODS.map((period) => {
              const record = todayRecords.find((reading) => reading.mealPeriod === period);
              const { before, after } = mealGlucose(record);
              return (
                <tr key={period}>
                  <th scope="row">{MEAL_META[period].label}</th>
                  <td>{before != null ? `${before} mg/dL` : '—'}</td>
                  <td>{after != null ? `${after} mg/dL` : '—'}</td>
                  <td>{record?.insulinUnits != null ? formatInsulinUnits(record.insulinUnits) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="card-surface" aria-labelledby="today-log-title" data-today-reveal>
        <h2 id="today-log-title">Leituras de hoje</h2>
        {deleteError && <p className="feedback-text err" role="alert">{deleteError}</p>}
        {todayRecords.length === 0 ? (
          <p className="empty-state">Nenhuma leitura registrada. Use <strong>Registrar glicemia</strong> para adicionar uma.</p>
        ) : (
          <ReadingTable records={todayRecords} labelledBy="today-log-title" onDelete={handleDelete} featuredRecommendationId={recommendation?.id} />
        )}
      </section>
    </div>
  );
}
