import { useState } from 'react';
import { ArrowUpRight, Droplet, Plus, RefreshCw } from 'lucide-react';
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
import { MealIcon } from '../components/Icons';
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
  const goalPercent = Math.min(100, Math.round(100 * stats.count / Math.max(1, settings.dailyGoal)));

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    try {
      await onDelete(id);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Falha ao excluir a leitura.');
    }
  };

  return (
    <div className="page-stack today-page">
      <PageHeader title="Hoje" description={formatFullDate(today)}>
        <button className="btn-secondary" type="button" onClick={onRefresh} disabled={loading}>
          <RefreshCw aria-hidden="true" size={16} />
          <span>{loading ? 'Atualizando…' : 'Atualizar'}</span>
        </button>
        <button className="btn-primary today-add-button" aria-haspopup="dialog" type="button" onClick={(event) => {
          event.currentTarget.focus();
          onAdd();
        }}>
          <Plus aria-hidden="true" size={18} />
          Registrar glicemia
        </button>
      </PageHeader>

      <div className="today-summary">
        <section className="today-reading" aria-labelledby="today-glucose-title">
          <h2 id="today-glucose-title"><Droplet aria-hidden="true" size={18} /> Última glicemia</h2>
          <div className="today-reading-value">
            <p className="today-reading-number">
              <strong key={latest?.value ?? 'empty'}>{latest?.value ?? '—'}</strong>
              <span>mg/dL</span>
            </p>
            {latest && latestStatus ? (
              <p className="today-reading-meta">
                <span className="today-status" data-level={latestStatus.level}>{latestStatus.label}</span>
                <time dateTime={latest.createdAt}>{formatTime(latest.createdAt)}</time>
              </p>
            ) : <p className="today-reading-meta">Aguardando a primeira leitura.</p>}
          </div>
          <dl className="today-target">
            <dt>Faixa-alvo</dt>
            <dd>{settings.targetMin}–{settings.targetMax} <span>mg/dL</span></dd>
          </dl>
        </section>
        <section className="today-overview" aria-labelledby="today-overview-title">
          <h2 id="today-overview-title">Resumo do dia</h2>
          <dl className="today-overview-stats">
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
      </div>

      {recommendation && (
        <section className="today-suggestion" aria-labelledby="today-suggestion-title">
          <div className="today-suggestion-content">
            <div className="today-suggestion-heading">
              <h2 id="today-suggestion-title">Sugestão da IA</h2>
              <time dateTime={recommendation.createdAt}>{formatTime(recommendation.createdAt)}</time>
            </div>
            <p>{recommendation.recommendation?.trim()}</p>
          </div>
        </section>
      )}

      <div className="today-details">
        <section className="today-data" aria-labelledby="today-log-title">
          <h2 id="today-log-title">Leituras de hoje</h2>
          {deleteError && <p className="feedback-text err" role="alert">{deleteError}</p>}
          {todayRecords.length === 0 ? (
            <div className="today-log-empty">
              <p>Nenhuma leitura registrada hoje. Registre a glicemia de uma refeição para começar.</p>
              <button type="button" className="today-empty-action" aria-haspopup="dialog" onClick={(event) => {
                event.currentTarget.focus();
                onAdd();
              }}>
                Registrar a primeira <ArrowUpRight aria-hidden="true" size={16} />
              </button>
            </div>
          ) : (
            <ReadingTable records={todayRecords} labelledBy="today-log-title" onDelete={handleDelete} featuredRecommendationId={recommendation?.id} />
          )}
        </section>

        <section className="today-data" aria-labelledby="today-meals-title">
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
                    <th scope="row"><span className="today-meal-name"><MealIcon period={period} />{MEAL_META[period].label}</span></th>
                    <td>{before != null ? `${before} mg/dL` : '—'}</td>
                    <td>{after != null ? `${after} mg/dL` : '—'}</td>
                    <td>{record?.insulinUnits != null ? formatInsulinUnits(record.insulinUnits) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
