import { useRef, useState } from 'react';
import type { GlucoseRecord } from '../../domain/glucose';
import { countGlucoseMeasurements, glucoseMeasurements, toDayKey } from '../../domain/glucoseStatistics';
import { formatFullDate, formatTime, MEAL_META, readingPhase } from '../glucoseFormatter';
import { MealTrail } from '../components/MealTrail';
import { ReadingTable } from '../components/ReadingTable';
import { MetricNumber } from '../components/MetricNumber';
import { useMetricsAppearance } from '../hooks/useMetricsAppearance';
import './TodayView.css';

interface TodayViewProps {
  records: GlucoseRecord[];
  name: string;
  onAdd: () => void;
  onDelete: (id: string) => Promise<void>;
}

const shortDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
const mealContext = { BREAKFAST: 'do café da manhã', LUNCH: 'do almoço', SNACK: 'do lanche', DINNER: 'do jantar' };

export function TodayView({ records, name, onAdd, onDelete }: TodayViewProps) {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const today = new Date();
  const todayKey = toDayKey(today);
  const todayRecords = records.filter((record) => toDayKey(record.createdAt) === todayKey);
  const content = useRef<HTMLDivElement>(null);
  useMetricsAppearance(content, todayKey, records);
  const measurements = glucoseMeasurements(todayRecords);
  const latestRecord = todayRecords.find((record) => countGlucoseMeasurements(record) > 0);
  const latest = latestRecord && glucoseMeasurements([latestRecord]).at(-1);
  const earliest = measurements.at(-1);
  const recommendation = todayRecords.find((record) => record.recommendation?.trim());
  const notes = todayRecords.filter((record) => record.note?.trim() || record.message?.trim());
  const phase = latest && readingPhase(latest.mealPeriod);
  const context = latest?.meal && (phase ? `${phase} ${mealContext[latest.meal]}` : MEAL_META[latest.meal].label);

  async function deleteReading(id: string) {
    setDeleteError(null);
    try {
      await onDelete(id);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Falha ao excluir a leitura.');
    }
  }

  return (
    <div ref={content} className="diary-page today-page">
      <header className="diary-page-heading today-heading">
        <div>
          <p className="section-label desktop-label">Seu diário de glicemia</p>
          <p className="section-label mobile-label">{shortDate.format(today).replaceAll('.', '').replace(' de ', ' ')}</p>
          <h1>Olá, {name}!</h1>
          <p className="heading-description desktop-label">Veja as medições do dia, antes e depois das refeições.</p>
        </div>
        <span className="today-date"><img src="/glucolog/date.svg" alt="" /><time dateTime={toDayKey(today)}>{formatFullDate(today)}</time></span>
      </header>

      <div className="today-grid">
        <div className="today-left">
          <section data-reveal className="diary-card latest-card" aria-labelledby="latest-reading">
            <div className="latest-reading">
              <h2 className="section-label" id="latest-reading">Última glicemia anotada</h2>
              <p className="latest-number">
                <strong>{latest ? <MetricNumber value={latest.value} /> : '—'}</strong>
                <span>mg/dL</span>
              </p>
              {latest ? <p className="latest-context"><time dateTime={latest.createdAt}>{formatTime(latest.createdAt)}</time>{context && ` · ${context}`}</p>
                : <button type="button" className="btn-secondary" onClick={onAdd}>Anotar a primeira medição</button>}
            </div>
            <div className="today-suggestion">
              <div className="suggestion-bubble">
                <strong className="section-label">{recommendation ? 'Sugestão da IA' : 'Contexto do diário'}</strong>
                <p>{recommendation?.recommendation?.trim() ?? 'Anote o que você comeu para comparar este registro com os próximos.'}</p>
                <img className="bubble-tip" src="/glucolog/bubble-tip.svg" alt="" />
              </div>
              <img className="today-mascot" src="/glucolog/mascot-thinking.png" alt="" />
            </div>
          </section>

          <section data-reveal className="diary-card today-summary">
            <h2 className="section-label">Resumo de hoje</h2>
            <p className="summary-count"><strong>{measurements.length}</strong> {measurements.length === 1 ? 'medição anotada' : 'medições anotadas'}</p>
            <div className="summary-times">
              <p>Primeira medição · {earliest ? formatTime(earliest.createdAt) : '—'}</p>
              <p>Mais recente · {latest ? formatTime(latest.createdAt) : '—'}</p>
            </div>
          </section>
        </div>
        <div className="today-right">
          <section data-reveal aria-labelledby="trail-heading">
            <header className="trail-heading">
              <div><h2 id="trail-heading">Trilha do dia</h2><p>Antes e depois das refeições</p></div>
              <span className="diary-pill">{measurements.length} {measurements.length === 1 ? 'registro' : 'registros'}</span>
            </header>
            <MealTrail records={todayRecords} latestId={latestRecord?.id} />
          </section>
          <section data-reveal className="diary-card today-notes" aria-labelledby="today-notes-heading">
            <h2 id="today-notes-heading"><span><img src="/glucolog/note.svg" alt="" /></span>Notas do dia</h2>
            {notes.length ? notes.map((record) => <p key={record.id}>“{record.note?.trim() || record.message?.trim()}”</p>) : <p>Nenhuma nota registrada hoje.</p>}
          </section>
          {todayRecords.length > 0 && (
            <details className="reading-management">
              <summary id="manage-readings">Gerenciar registros de hoje</summary>
              {deleteError && <p className="field-error" role="alert">{deleteError}</p>}
              <ReadingTable records={todayRecords} labelledBy="manage-readings" onDelete={deleteReading} featuredRecommendationId={recommendation?.id} />
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
