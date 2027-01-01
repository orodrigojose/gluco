import { MetricNumber } from '../components/MetricNumber';
import { useMemo, useRef, useState } from 'react';
import type { GlucoseMeasurement, GlucoseRecord } from '../../domain/glucose';
import { addDays, glucoseMeasurements, toDayKey } from '../../domain/glucoseStatistics';
import { useMetricsAppearance } from '../hooks/useMetricsAppearance';
import { formatTime, readingPhase } from '../glucoseFormatter';
import './MetricsView.css';

const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });
const shortDayMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const intervalFormat = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const average = (values: number[]) => values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;

interface DayPoint {
  date: Date;
  average: number | null;
}

function GlucoseChart({ days }: { days: DayPoint[] }) {
  const [focused, setFocused] = useState<number | null>(null);
  const values = days.flatMap((day) => day.average == null ? [] : [day.average]);
  if (!values.length) return <p className="chart-empty muted">Nenhuma medição neste período.</p>;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const floor = Math.min(80, Math.floor(min / 10) * 10);
  const ceiling = Math.max(150, Math.ceil(max / 10) * 10);
  const width = 600;
  const left = 42;
  const right = 18;
  const top = 14;
  const bottom = 155;
  const x = (index: number) => left + (width - left - right) * index / Math.max(1, days.length - 1);
  const y = (value: number) => bottom - (bottom - top) * (value - floor) / (ceiling - floor);
  const last = days.findLastIndex((day) => day.average != null);
  const segments: { x: number; y: number }[][] = [];
  let segment: (typeof segments)[number] | undefined;
  days.forEach((day, index) => {
    if (day.average == null) {
      segment = undefined;
      return;
    }
    if (!segment) {
      segment = [];
      segments.push(segment);
    }
    segment.push({ x: x(index), y: y(day.average) });
  });

  return (
    <>
      <div className="metrics-plot" data-metric-motion>
        <svg viewBox={`0 0 ${width} 190`} role="group" aria-label="Gráfico de médias diárias em mg/dL">
          {[ceiling, Math.round((floor + ceiling) / 2), floor].map((tick) => (
            <g key={tick}>
              <text x="0" y={y(tick) + 4}>{tick}</text>
              <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} className="plot-gridline" />
            </g>
          ))}
          <g className="plot-series">
            {segments.map((points) => {
              if (points.length < 2) return null;
              const first = points[0];
              const lastPoint = points[points.length - 1];
              const line = points.map(({ x, y }) => `${x},${y}`).join(' ');
              const area = `${first.x},${bottom} ${line} ${lastPoint.x},${bottom}`;

              return (
                <g key={first.x}>
                  <polygon points={area} className="plot-area" />
                  <polyline points={line} className="plot-line" />
                </g>
              );
            })}
          </g>
          {days.map(({ date, average: value }, index) => (
            <g key={toDayKey(date)}>
              {value != null && (
                <g tabIndex={0} role="img" aria-label={`${dayMonth.format(date)}, ${value} mg/dL`}
                  onFocus={() => setFocused(index)} onBlur={() => setFocused(null)}
                  onPointerEnter={() => setFocused(index)} onPointerLeave={() => setFocused(null)}>
                  <circle cx={x(index)} cy={y(value)} r="10" fill="transparent" />
                  <circle cx={x(index)} cy={y(value)} r={index === last || index === focused ? 5.5 : 3.5}
                    className={index === last || index === focused ? 'plot-dot plot-dot-current' : 'plot-dot'} />
                </g>
              )}
              {(days.length <= 7 || index % Math.ceil(days.length / 7) === 0 || index === days.length - 1) &&
                <text x={x(index)} y="177" textAnchor="middle" className={index === days.length - 1 ? 'plot-today' : undefined}>{date.getDate()}</text>}
            </g>
          ))}
        </svg>
        {focused != null && days[focused]?.average != null && <output className="chart-tooltip">{dayMonth.format(days[focused].date)} · {days[focused].average} mg/dL</output>}
      </div>
      <dl className="chart-extremes">
        <div><dt>Menor média diária</dt><dd><MetricNumber value={min} /> mg/dL</dd></div><div><dt>Maior média diária</dt><dd><MetricNumber value={max} /> mg/dL</dd></div>
      </dl>
    </>
  );
}

function PhaseAverage({ label, readings, scale }: { label: string; readings: GlucoseMeasurement[]; scale: number }) {
  const value = average(readings.map((reading) => reading.value));
  return (
    <div className="phase-average">
      <div><span>{label}</span><strong>{value == null ? 'Sem registro' : <><MetricNumber value={value} /> mg/dL</>}</strong></div>
      <div className="phase-track" aria-hidden="true"><span style={{ inlineSize: `${(value ?? 0) / scale * 100}%` }} /></div>
    </div>
  );
}

function indexMeasurements(records: GlucoseRecord[]) {
  const byDay = new Map<string, GlucoseMeasurement[]>();
  let latest: GlucoseMeasurement | undefined;

  for (const record of records) {
    const readings = glucoseMeasurements([record]);
    if (readings.length === 0) continue;
    latest ??= readings.at(-1);

    const key = toDayKey(record.createdAt);
    const day = byDay.get(key);
    if (day) day.push(...readings);
    else byDay.set(key, readings);
  }

  return { byDay, latest };
}

export function MetricsView({ records }: { records: GlucoseRecord[] }) {
  const [{ period, direction }, setRange] = useState({ period: 7, direction: 0 });

  function changePeriod(next: number) {
    if (next === period) return;
    setRange({ period: next, direction: Math.sign(next - period) });
  }

  const content = useRef<HTMLDivElement>(null);
  useMetricsAppearance(content, period, records);
  const today = new Date();
  const todayKey = toDayKey(today);
  const start = addDays(today, 1 - period);
  const { byDay, latest } = useMemo(() => indexMeasurements(records), [records]);

  const todayReadings = byDay.get(todayKey) ?? [];
  const days = Array.from({ length: period }, (_, index) => {
    const date = addDays(start, index);
    return { date, average: average(byDay.get(toDayKey(date))?.map((reading) => reading.value) ?? []) };
  });
  const periodAverage = average(days.flatMap((day) => day.average == null ? [] : [day.average]));
  const before = todayReadings.filter((reading) => readingPhase(reading.mealPeriod) === 'Antes');
  const after = todayReadings.filter((reading) => readingPhase(reading.mealPeriod) === 'Depois');
  const scale = Math.max(160, ...before.map((reading) => reading.value), ...after.map((reading) => reading.value));

  return (
    <div className="diary-page metrics-page" ref={content} data-period-direction={direction}>
      <header className="diary-page-heading">
        <p className="section-label">Dados dos seus registros</p><h1>Suas métricas</h1>
        <p className="heading-description">Veja como as medições variaram ao longo do período.</p>
      </header>
      <div className="metrics-period">
        <div key={period}><img src="/glucolog/date.svg" alt="" /><span className="desktop-label">{intervalFormat.formatRange(start, today)}</span>
          <span className="mobile-label">{shortDayMonth.formatRange(start, today).replaceAll('.', '')}</span></div>
        <select className="gluco-input" aria-label="Período das métricas" value={period} onChange={(event) => changePeriod(Number(event.target.value))}>
          {[7, 14, 30].map((count) => <option key={count} value={count}>{count} dias</option>)}
        </select>
      </div>

      <div className="metrics-kpis">
        <section data-reveal className="diary-card metric-kpi">
          <h2>Média · {period} dias</h2><p><strong>{periodAverage == null ? '—' : <MetricNumber key={period} value={periodAverage} />}</strong> <small>mg/dL</small></p>
          <span>Médias diárias</span>
        </section>
        <section data-reveal className="diary-card metric-kpi metrics-spotlight">
          <h2>Última leitura</h2><p><strong>{latest ? <MetricNumber key={period} value={latest.value} /> : '—'}</strong> <small>mg/dL</small></p>
          <span>{latest ? `${toDayKey(latest.createdAt) === todayKey ? 'Hoje' : dayMonth.format(new Date(latest.createdAt))}, ${formatTime(latest.createdAt)}` : 'Sem registro'}</span>
        </section>
        <section data-reveal className="diary-card metric-kpi">
          <h2>Registros hoje</h2><p><strong><MetricNumber key={period} value={todayReadings.length} /></strong></p><span>{dayMonth.format(today)}</span>
        </section>
      </div>

      <div className="metrics-grid">
        <section data-reveal className="diary-card metrics-chart" aria-labelledby="metrics-chart-heading">
          <h2 id="metrics-chart-heading">Glicemia ao longo do tempo</h2>
          <p className="muted">Média diária dos registros · mg/dL</p>
          <GlucoseChart key={period} days={days} />
        </section>
        <div className="metrics-side">
          <section data-reveal className="diary-card metrics-comparison">
            <h2>Antes e depois das refeições</h2><p className="muted">Hoje · Média dos registros por momento</p>
            <PhaseAverage label="Antes" readings={before} scale={scale} />
            <PhaseAverage label="Depois" readings={after} scale={scale} />
          </section>
          <section data-reveal className="diary-guide metrics-guide">
            <div><p className="section-label">Leitura dos gráficos</p><h2>Encontre seus padrões</h2><p>Compare as medições antes e depois das refeições.</p></div>
            <img src="/glucolog/mascot-pointing.png" alt="" />
          </section>
        </div>
      </div>
    </div>
  );
}
