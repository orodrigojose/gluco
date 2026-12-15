import { useState } from 'react';
import type { AppSettings, GlucoseRecord } from '../types/gluco';
import {
  addDays,
  computePeriodStats,
  formatFullDate,
  glucoseMeasurements,
  startOfWeek,
  toDayKey,
} from '../utils/glucose';
import { PageHeader } from '../components/PageHeader';
import { ReadingTable } from '../components/ReadingTable';

interface WeeklyViewProps {
  records: GlucoseRecord[];
  settings: AppSettings;
}

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const dateLabel = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });

export function WeeklyView({ records, settings }: WeeklyViewProps) {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const todayKey = toDayKey(new Date());
  const selectedDayKey = toDayKey(selectedDate);
  const weekStart = startOfWeek(selectedDate);
  const weekEnd = addDays(weekStart, 6);
  const days = WEEKDAYS.map((label, index) => {
    const date = addDays(weekStart, index);
    return { date, key: toDayKey(date), label, records: [] as GlucoseRecord[] };
  });

  for (const record of records) {
    const day = days.find(({ key }) => key === toDayKey(record.createdAt));
    day?.records.push(record);
  }

  const selectedDay = days.find(({ key }) => key === selectedDayKey) ?? days[0];
  const selectedRecords = selectedDay.records.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const selectedStats = computePeriodStats(
    selectedRecords,
    settings.targetMin,
    settings.targetMax
  );
  const dailyReadings = days.map((day) => glucoseMeasurements(day.records).length);
  const activeDays = dailyReadings.filter((count) => count > 0).length;

  return (
    <div className="page-stack">
      <PageHeader title="Histórico semanal" description="Selecione um dia para consultar as leituras.">
        <div className="field-group week-picker">
          <label htmlFor="week-date">Escolher uma data da semana</label>
          <input
            id="week-date"
            type="date"
            className="gluco-input"
            value={selectedDayKey}
            onChange={(event) => {
              const date = event.currentTarget.value;
              if (date) setSelectedDate(new Date(`${date}T00:00:00`));
            }}
          />
        </div>
      </PageHeader>

      <div className="weekly-split-grid">
        <section className="card-surface" aria-labelledby="week-calendar-title">
          <h2 id="week-calendar-title">Registros por dia</h2>
          <div className="week-controls">
            <div className="week-nav">
              <button type="button" className="icon-nav-btn" onClick={() => setSelectedDate(addDays(weekStart, -7))} aria-label="Semana anterior">
                ‹
              </button>
              <span className="week-title" aria-live="polite">
                {dateLabel.format(weekStart)} a {dateLabel.format(weekEnd)}
              </span>
              <button type="button" className="icon-nav-btn" onClick={() => setSelectedDate(addDays(weekStart, 7))} aria-label="Próxima semana">
                ›
              </button>
            </div>
            <button type="button" className="btn-secondary small" onClick={() => setSelectedDate(new Date())}>
              Semana atual
            </button>
          </div>
          <p className="week-summary"><strong>{activeDays} de 7 dias</strong> com leituras</p>
          <div className="calendar-grid">
            {days.map((day, index) => {
              const count = dailyReadings[index];
              const intensity = Math.min(count, 4);
              const selected = day.key === selectedDayKey;
              return (
                <button
                  key={day.key}
                  type="button"
                  className={`calendar-day week-day heat-${intensity}${selected ? ' selected' : ''}${day.key === todayKey ? ' today' : ''}`}
                  aria-current={day.key === todayKey ? 'date' : undefined}
                  aria-pressed={selected}
                  aria-label={`${formatFullDate(day.date)}, ${count} ${count === 1 ? 'leitura' : 'leituras'}`}
                  onClick={() => setSelectedDate(day.date)}
                >
                  <span className="day-meta">{day.label}</span>
                  <span className="day-num">{day.date.getDate()}</span>
                  <span className="day-meta">{count ? `${count}×` : '–'}</span>
                </button>
              );
            })}
          </div>
        </section>
        <section className="card-surface day-inspector" aria-labelledby="week-readings-title">
          <div>
            <h2 id="week-readings-title" className="day-inspector-title">{formatFullDate(selectedDay.date)}</h2>
            {selectedStats.count > 0 && (
              <p className="section-sub">
                {selectedStats.count} {selectedStats.count === 1 ? 'leitura' : 'leituras'} · Média de {selectedStats.average} mg/dL
              </p>
            )}
          </div>

          {selectedRecords.length === 0 ? (
            <p className="empty-state">Nenhuma leitura registrada neste dia.</p>
          ) : (
            <ReadingTable records={selectedRecords} labelledBy="week-readings-title" range={settings} />
          )}
        </section>
      </div>
    </div>
  );
}
