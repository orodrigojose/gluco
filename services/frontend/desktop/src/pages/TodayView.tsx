import { useState } from 'react';
import type { AppSettings, GlucoseRecord } from '../types/gluco';
import {
  computePeriodStats,
  formatFullDate,
  formatTime,
  getGlucoseStatus,
  toDayKey,
} from '../utils/glucose';
import { RefreshIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import { ReadingTable } from '../components/ReadingTable';

interface TodayViewProps {
  records: GlucoseRecord[];
  settings: AppSettings;
  onDelete: (id: string) => Promise<void>;
  onRefresh: () => void;
  loading: boolean;
}

export function TodayView({ records, settings, onDelete, onRefresh, loading }: TodayViewProps) {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const today = new Date();
  const todayKey = toDayKey(today);
  const todayRecords = records
    .filter((record) => toDayKey(record.createdAt) === todayKey)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const stats = computePeriodStats(todayRecords, settings.targetMin, settings.targetMax);
  const latest = todayRecords[0];
  const latestStatus = latest
    ? getGlucoseStatus(latest.value, settings.targetMin, settings.targetMax)
    : null;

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
          <span className={loading ? 'refresh-icon is-refreshing' : 'refresh-icon'}>
            <RefreshIcon size={16} />
          </span>
          <span>{loading ? 'Atualizando…' : 'Atualizar'}</span>
        </button>
      </PageHeader>

      <section className="today-summary" aria-label="Resumo do dia">
        <div className="today-stat today-stat-latest">
          <span>Última leitura</span>
          <p><strong>{latest?.value ?? '—'}</strong> <small>mg/dL</small></p>
          {latest && latestStatus ? (
            <span className="today-stat-detail" style={{ color: latestStatus.color }}>
              {formatTime(latest.createdAt)} · {latestStatus.label}
            </span>
          ) : (
            <span className="today-stat-detail">Sem leituras hoje</span>
          )}
        </div>
        <div className="today-stat">
          <span>Média do dia</span>
          <p><strong>{stats.count ? stats.average : '—'}</strong> <small>mg/dL</small></p>
          <span className="today-stat-detail">
            {stats.count ? `${stats.inRangePercent}% das leituras na faixa` : `Faixa de ${settings.targetMin} a ${settings.targetMax} mg/dL`}
          </span>
        </div>
        <div className="today-stat">
          <span>Registros hoje</span>
          <p><strong>{stats.count}</strong></p>
          <span className="today-stat-detail">Meta diária de {settings.dailyGoal}</span>
        </div>
      </section>

      <section className="card-surface" aria-labelledby="today-log-title">
        <h2 id="today-log-title">Leituras de hoje</h2>
        {deleteError && <p className="feedback-text err" role="alert">{deleteError}</p>}
        {todayRecords.length === 0 ? (
          <p className="empty-state">Nenhuma leitura registrada. Use <strong>Nova leitura</strong> na barra inferior para adicionar uma.</p>
        ) : (
          <ReadingTable records={todayRecords} labelledBy="today-log-title" onDelete={handleDelete} />
        )}
      </section>
    </div>
  );
}
