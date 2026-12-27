import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AppSettings } from '../../application/settings';
import type { GlucoseRecord } from '../../domain/glucose';
import {
  addDays,
  computePeriodStats,
  glucoseMeasurements,
  startOfWeek,
  toDayKey,
} from '../../domain/glucoseStatistics';
import { formatFullDate, formatTime } from '../glucoseFormatter';
import { PageHeader } from '../components/PageHeader';
import { ReadingTable } from '../components/ReadingTable';

interface WeeklyViewProps {
  records: GlucoseRecord[];
  settings: AppSettings;
}

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const WEEKS = 12;
const DAYS = WEEKS * WEEKDAYS.length;
const dateLabel = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });
const weekLabel = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' });

export function WeeklyView({ records, settings }: WeeklyViewProps) {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [windowEnd, setWindowEnd] = useState(() => startOfWeek(new Date()));
  const todayKey = toDayKey(new Date());
  const selectedKey = toDayKey(selectedDate);
  const windowStart = addDays(windowEnd, -(DAYS - WEEKDAYS.length));
  const lastDay = addDays(windowEnd, 6);
  const lastKey = toDayKey(lastDay);
  const firstKey = toDayKey(windowStart);

  const recordsByDay = useMemo(() => {
    const days = new Map<string, GlucoseRecord[]>();
    for (const record of records) {
      const key = toDayKey(record.createdAt);
      const day = days.get(key);
      if (day) day.push(record);
      else days.set(key, [record]);
    }
    return days;
  }, [records]);

  const weeks = Array.from({ length: WEEKS }, (_, week) =>
    WEEKDAYS.map((_, day) => {
      const date = addDays(windowStart, week * 7 + day);
      const key = toDayKey(date);
      return { key, date, count: glucoseMeasurements(recordsByDay.get(key) ?? []).length };
    })
  );
  const counts = weeks.flat().map((day) => day.count);
  const activeDays = counts.filter((count) => count > 0).length;
  const total = counts.reduce((sum, count) => sum + count, 0);
  const selectedRecords = [...(recordsByDay.get(selectedKey) ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const selectedStats = computePeriodStats(selectedRecords, settings.targetMin, settings.targetMax);
  const recommendation = selectedRecords.find((record) => record.recommendation?.trim());

  function pickDate(date: Date) {
    const key = toDayKey(date);
    setSelectedDate(date);
    if (key < firstKey || key > lastKey) setWindowEnd(startOfWeek(date));
  }

  function page(direction: number) {
    const nextEnd = addDays(windowEnd, direction * DAYS);
    setWindowEnd(nextEnd);
    setSelectedDate(addDays(selectedDate, direction * DAYS));
  }

  return (
    <div className="page-stack history-page">
      <PageHeader title="Histórico" description="Selecione um dia no mapa para ver suas leituras.">
        <div className="field-group week-picker">
          <label htmlFor="week-date">Escolher uma data</label>
          <input id="week-date" type="date" className="gluco-input" value={selectedKey}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (value) pickDate(new Date(`${value}T00:00:00`));
            }}
          />
        </div>
      </PageHeader>

      <section className="card-surface history-card" aria-labelledby="activity-title">
        <div className="history-heading">
          <div>
            <h2 id="activity-title">Mapa de leituras</h2>
            <p className="history-range" aria-live="polite">{dateLabel.format(windowStart)} a {dateLabel.format(lastDay)}</p>
          </div>
          <div className="week-nav">
            <button className="icon-nav-btn" aria-label="12 semanas anteriores" type="button" onClick={() => page(-1)}><ChevronLeft aria-hidden="true" size={18} /></button>
            <button className="btn-secondary small" type="button" onClick={() => {
              const now = new Date();
              setWindowEnd(startOfWeek(now));
              setSelectedDate(now);
            }}>Hoje</button>
            <button className="icon-nav-btn" aria-label="12 semanas seguintes" type="button" onClick={() => page(1)}><ChevronRight aria-hidden="true" size={18} /></button>
          </div>
        </div>

        <div className="history-totals">
          <div><strong>{activeDays}</strong><span>Dias com leituras</span></div>
          <div><strong>{total}</strong><span>Leituras no período</span></div>
        </div>

        <div className="history-matrix" key={firstKey} aria-label="Frequência de leituras por dia">
          <div className="history-axis" aria-hidden="true">
            {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
          </div>
          {weeks.map((week, index) => (
            <div className="history-week" key={week[0].key}>
              {week.map(({ key, date, count }) => (
                <button key={key} type="button"
                  className={`history-square heat-${Math.min(count, 4)}`}
                  aria-current={key === todayKey ? 'date' : undefined}
                  aria-pressed={key === selectedKey}
                  aria-label={`${formatFullDate(date)} · ${count} ${count === 1 ? 'leitura' : 'leituras'}`}
                  title={`${dateLabel.format(date)} · ${count} ${count === 1 ? 'leitura' : 'leituras'}`}
                  onClick={() => setSelectedDate(date)}
                >
                  <span aria-hidden="true">{date.getDate()}</span>
                </button>
              ))}
              <span className="history-week-label" aria-hidden="true">{index % 3 === 0 ? weekLabel.format(week[0].date) : ''}</span>
            </div>
          ))}
        </div>
        <div className="history-legend" aria-label="Leituras por dia">
          <span>Leituras por dia</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="history-legend-item">
              <span className={`history-swatch heat-${level}`} aria-hidden="true" />
              {level === 4 ? '4+' : level}
            </span>
          ))}
        </div>
      </section>

      <section className="card-surface day-inspector" aria-labelledby="week-readings-title">
        <div className="history-day-summary" key={selectedKey}>
          <p className="history-day-label">{selectedKey === todayKey ? 'Hoje' : 'Dia selecionado'}</p>
          <h2 id="week-readings-title" aria-live="polite">{formatFullDate(selectedDate)}</h2>
          {selectedStats.count > 0 && (
            <div className="history-day-metrics">
              <span><strong>{selectedStats.count}</strong> {selectedStats.count === 1 ? 'leitura' : 'leituras'}</span>
              <span><strong>{selectedStats.average} mg/dL</strong> de média</span>
              <span><strong>{selectedStats.inRangePercent}%</strong> na faixa</span>
            </div>
          )}
        </div>
        <div className="history-recommendation" aria-live="polite">
          <img key={selectedKey + '-mascot'} className="history-mascot" src={`${import.meta.env.BASE_URL}mascots/4.png`} width="56" height="56" alt="" />
          <div className="history-speech" key={selectedKey}>
            <div className="history-speech-heading">
              <h3>Sugestão da IA</h3>
              {recommendation && <time dateTime={recommendation.createdAt}>{formatTime(recommendation.createdAt)}</time>}
            </div>
            <p>{recommendation?.recommendation?.trim() || 'Sem sugestão da IA para este dia.'}</p>
          </div>
        </div>
        {selectedRecords.length === 0 ? (
          <p className="empty-state">Nenhum registro neste dia.</p>
        ) : (
          <ReadingTable records={selectedRecords} labelledBy="week-readings-title" range={settings}
            featuredRecommendationId={recommendation?.id} />
        )}
      </section>
    </div>
  );
}
