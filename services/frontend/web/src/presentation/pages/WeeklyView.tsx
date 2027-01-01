import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { GlucoseRecord } from '../../domain/glucose';
import { addDays, countGlucoseMeasurements, glucoseMeasurements, startOfWeek, toDayKey } from '../../domain/glucoseStatistics';
import { formatFullDate, formatInsulinUnits, formatMonthYear, formatTime, MEAL_META, readingPhase } from '../glucoseFormatter';
import './WeeklyView.css';

const MODES = ['Mês', 'Período', 'Dia'] as const;
const WEEKDAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const dateName = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });
const fromKey = (key: string) => new Date(`${key}T00:00:00`);
const mealContext = { BREAKFAST: 'do café da manhã', LUNCH: 'do almoço', SNACK: 'do lanche', DINNER: 'do jantar' };

function usePanelMotion(key: string | number) {
  const panel = useRef<HTMLDivElement>(null);
  const pending = useRef<{ height: number; transform: string } | null>(null);

  function prepare(transform: string) {
    if (!panel.current || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    pending.current = { height: panel.current.getBoundingClientRect().height, transform };
  }

  useLayoutEffect(() => {
    const element = panel.current;
    const start = pending.current;
    pending.current = null;
    if (!element || !start || !element.animate) return;

    const animation = element.animate([
      { height: `${start.height}px`, opacity: 0, transform: start.transform, overflow: 'clip' },
      { height: `${element.offsetHeight}px`, opacity: 1, transform: 'none', overflow: 'clip' },
    ], { duration: 310, easing: 'cubic-bezier(.2, .8, .2, 1)' });

    return () => animation.cancel();
  }, [key]);

  return [panel, prepare] as const;
}

export function WeeklyView({ records }: { records: GlucoseRecord[] }) {
  const today = toDayKey(new Date());
  const [mode, setMode] = useState<(typeof MODES)[number]>('Mês');
  const [panel, prepareMode] = usePanelMotion(mode);
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [grid, prepareMonth] = usePanelMotion(month.getTime());
  const [dayDetails, prepareDay] = usePanelMotion(selected);
  const [rangeStart, setRangeStart] = useState(() => toDayKey(addDays(new Date(), -6)));
  const [rangeEnd, setRangeEnd] = useState(today);

  const recordsByDay = useMemo(() => {
    const grouped = new Map<string, { records: GlucoseRecord[]; count: number }>();
    for (const record of records) {
      const key = toDayKey(record.createdAt);
      const count = countGlucoseMeasurements(record);
      const day = grouped.get(key);
      if (day) {
        day.records.push(record);
        day.count += count;
      } else {
        grouped.set(key, { records: [record], count });
      }
    }
    return grouped;
  }, [records]);

  const firstCell = startOfWeek(month);
  const finalDay = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const leadingDays = (month.getDay() + 6) % 7;
  const calendar = Array.from({ length: Math.ceil((leadingDays + finalDay.getDate()) / 7) * 7 },
    (_, index) => addDays(firstCell, index));
  const range = mode === 'Período'
    ? [...recordsByDay.entries()].filter(([key]) => key >= rangeStart && key <= rangeEnd)
    : [];
  const selectedRecords = [...(recordsByDay.get(selected)?.records ?? [])].reverse();
  const selectedReadings = glucoseMeasurements(selectedRecords);

  function changeMode(next: typeof mode) {
    if (next === mode) return;
    prepareMode(MODES.indexOf(next) > MODES.indexOf(mode) ? 'translateX(12px)' : 'translateX(-12px)');
    setMode(next);
  }

  function changeMonth(direction: -1 | 1) {
    prepareMonth(`translateX(${direction * 16}px)`);
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  }

  function selectDay(key: string) {
    if (!key || key === selected) return;
    prepareDay('translateY(8px)');
    setSelected(key);
    const date = fromKey(key);
    setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  }

  return (
    <div className="diary-page history-page">
      <header className="diary-page-heading">
        <p className="section-label">Seu calendário de registros</p>
        <h1>Seu histórico</h1>
        <p className="heading-description">Explore seus registros por mês, período ou dia.</p>
      </header>

      <section data-reveal className="diary-guide history-guide">
        <div><p className="section-label">Guia do calendário</p><h2>Cada registro conta</h2>
          <p>A cor de cada dia indica quantos registros você fez. Veja a escala abaixo do calendário.</p></div>
        <img src="/glucolog/mascot-celebrating.png" alt="" />
      </section>

      <div className="history-grid">
        <section data-reveal className="diary-card history-calendar" aria-label="Calendário de registros">
          <div className="calendar-modes" role="group" aria-label="Visualização do histórico">
            <span
              aria-hidden
              className="calendar-mode-pill"
              style={{ transform: `translateX(calc(${MODES.indexOf(mode)} * (100% + var(--mode-gap))))` }}
            />
            {MODES.map((item) => <button key={item} type="button" aria-pressed={mode === item} onClick={() => changeMode(item)}>{item}</button>)}
          </div>
          <div ref={panel} className="history-mode-panel">
            {mode === 'Mês' && (
              <>
                <header className="calendar-heading">
                  <h2 aria-live="polite">{formatMonthYear(month)}</h2>
                  <div>
                    <button className="icon-button outlined" type="button" aria-label="Mês anterior" onClick={() => changeMonth(-1)}><img src="/glucolog/previous.svg" alt="" /></button>
                    <button className="icon-button outlined" type="button" aria-label="Próximo mês" onClick={() => changeMonth(1)}><img src="/glucolog/next.svg" alt="" /></button>
                  </div>
                </header>
                <div ref={grid} className="calendar-grid">
                  {WEEKDAYS.map((day) => <span className="calendar-weekday" key={day} title={day}>{day[0]}</span>)}
                  {calendar.map((date) => {
                    const key = toDayKey(date);
                    if (date.getMonth() !== month.getMonth()) return <span className="calendar-blank" key={key} aria-hidden="true">·</span>;
                    const count = recordsByDay.get(key)?.count ?? 0;
                    return (
                      <button className="calendar-day" type="button" key={key} data-intensity={Math.min(count, 4)}
                        aria-current={key === today ? 'date' : undefined} aria-pressed={key === selected}
                        aria-label={`${formatFullDate(date)}, ${count} ${count === 1 ? 'registro' : 'registros'}`}
                        onClick={() => selectDay(key)}>{date.getDate()}</button>
                    );
                  })}
                </div>
                <div className="calendar-legend"><span>0</span>{[0, 1, 2, 3, 4].map((level) => <i aria-hidden="true" key={level} data-intensity={level} />)}<span>4+ registros</span></div>
              </>
            )}
            {mode === 'Dia' && (
              <div className="field-group history-fields"><label htmlFor="history-day">Escolher uma data</label>
                <input className="gluco-input" type="date" id="history-day" value={selected} onChange={(event) => selectDay(event.target.value)} /></div>
            )}
            {mode === 'Período' && (
              <>
                <div className="history-fields history-range">
                  <div className="field-group"><label htmlFor="history-start">De</label><input className="gluco-input" type="date" id="history-start" value={rangeStart} max={rangeEnd} onChange={(event) => { if (event.target.value) setRangeStart(event.target.value); }} /></div>
                  <div className="field-group"><label htmlFor="history-end">Até</label><input className="gluco-input" type="date" id="history-end" value={rangeEnd} min={rangeStart} onChange={(event) => { if (event.target.value) setRangeEnd(event.target.value); }} /></div>
                </div>
                {range.length ? <ul className="history-range-list">{range.map(([key, day]) => (
                  <li key={key}><button type="button" aria-pressed={selected === key} onClick={() => selectDay(key)}>
                    <span>{dateName.format(fromKey(key))}</span><strong>{day.count}</strong>
                  </button></li>
                ))}</ul> : <p className="muted">Nenhum registro neste período.</p>}
              </>
            )}
          </div>
        </section>

        <section data-reveal className="diary-card history-selected" aria-labelledby="history-selected-date">
          <p className="section-label">Dia selecionado</p>
          <div ref={dayDetails} className="history-day-details">
            <h2 id="history-selected-date" aria-live="polite">{dateName.format(fromKey(selected))}</h2>
            {selectedReadings.length > 0 ? <ul className="history-readings">{selectedReadings.map((reading) => {
              const phase = readingPhase(reading.mealPeriod);
              const context = reading.meal && (phase ? `${phase} ${mealContext[reading.meal]}` : MEAL_META[reading.meal].label);
              return <li key={reading.id}><span><time dateTime={reading.createdAt}>{formatTime(reading.createdAt)}</time>{context && ` · ${context}`}</span><strong>{reading.value} mg/dL</strong></li>;
            })}</ul> : <p className="muted">Nenhuma medição neste dia.</p>}
            {selectedRecords.some((record) => record.note || record.message || record.recommendation || record.insulinUnits != null) && (
              <details className="history-details">
                <summary>Notas e detalhes</summary>
                <ul>{selectedRecords.map((record) => {
                  const note = record.note || record.message;
                  const meal = record.mealPeriod && MEAL_META[record.mealPeriod].label;
                  if (!note && !record.recommendation && record.insulinUnits == null) return null;
                  return <li key={record.id}>
                    <strong>{meal || formatTime(record.createdAt)}</strong>
                    {note && <p>{note}</p>}{record.recommendation && <p>{record.recommendation}</p>}
                    {record.insulinUnits != null && <p>Insulina · {formatInsulinUnits(record.insulinUnits)}</p>}
                  </li>;
                })}</ul>
              </details>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
