import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { AppSettings } from '../../application/settings';
import type { GlucoseRecord } from '../../domain/glucose';
import {
  ALL_MEAL_PERIODS,
  ALL_SOURCES,
  addDays,
  averageGlucoseForMeal,
  summarizeGlucoseMeasurements,
  glucoseMeasurements,
  toDayKey,
} from '../../domain/glucoseStatistics';
import {
  MEAL_META,
  SOURCE_META,
  computeDiabetesTrend,
  formatFullDate,
  formatTime,
  readingPhase,
} from '../glucoseFormatter';
import { PlatformIcon, TrendIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';

gsap.registerPlugin(useGSAP);

type MetricsPeriod = 'daily' | 'weekly' | 'monthly';

interface MetricsViewProps {
  records: GlucoseRecord[];
  settings: AppSettings;
}

interface ChartPoint {
  label: string;
  value: number | null;
  count: number;
  detail?: string;
}

export const MetricsView: React.FC<MetricsViewProps> = ({
  records,
  settings,
}) => {
  const [period, setPeriod] = useState<MetricsPeriod>('weekly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(780);

  useEffect(() => {
    const container = chartRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setChartWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const { currentRecords, previousRecords, chartPoints, periodLabel, prevLabel } =
    useMemo(() => {
      const measurements = glucoseMeasurements(records);
      const now = new Date();
      const todayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );

      const tomorrowStart = addDays(todayStart, 1);

      if (period === 'daily') {
        const yesterdayStart = new Date(todayStart);
        yesterdayStart.setDate(todayStart.getDate() - 1);

        const todayKey = toDayKey(todayStart);
        const yesterdayKey = toDayKey(yesterdayStart);

        const curr = measurements
          .filter((r) => toDayKey(r.createdAt) === todayKey)
          .sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        const prev = measurements.filter((r) => toDayKey(r.createdAt) === yesterdayKey);

        const pts: ChartPoint[] = curr.map((r) => ({
          label: formatTime(r.createdAt),
          value: r.value,
          count: 1,
          detail: r.meal ? [MEAL_META[r.meal].label, readingPhase(r.mealPeriod)].filter(Boolean).join(' · ') : undefined,
        }));

        return {
          currentRecords: curr,
          previousRecords: prev,
          chartPoints: pts,
          periodLabel: 'Hoje',
          prevLabel: 'dia anterior',
        };
      }

      if (period === 'weekly') {
        const currStart = new Date(todayStart);
        currStart.setDate(todayStart.getDate() - 6);
        const prevStart = new Date(currStart);
        prevStart.setDate(currStart.getDate() - 7);

        const curr = measurements.filter(
          (r) => {
          const date = new Date(r.createdAt);
          return date >= currStart && date < tomorrowStart;
        }
        );
        const prev = measurements.filter((r) => {
          const t = new Date(r.createdAt).getTime();
          return t >= prevStart.getTime() && t < currStart.getTime();
        });

        const pts: ChartPoint[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(todayStart);
          d.setDate(todayStart.getDate() - i);
          const key = toDayKey(d);
          const dayRecs = curr.filter((r) => toDayKey(r.createdAt) === key);
          const dayLabel = new Intl.DateTimeFormat('pt-BR', {
            weekday: 'short',
          })
            .format(d)
            .replace('.', '');
          if (dayRecs.length === 0) {
            pts.push({ label: dayLabel, value: null, count: 0 });
          } else {
            const vals = dayRecs.map((x) => x.value);
            pts.push({
              label: dayLabel,
              value: Math.max(...vals),
              count: dayRecs.length,
            });
          }
        }

        return {
          currentRecords: curr,
          previousRecords: prev,
          chartPoints: pts,
          periodLabel: 'Últimos 7 dias',
          prevLabel: '7 dias anteriores',
        };
      }

      const currStart = new Date(todayStart);
      currStart.setDate(todayStart.getDate() - 29);
      const prevStart = new Date(currStart);
      prevStart.setDate(currStart.getDate() - 30);

      const curr = measurements.filter(
        (r) => {
          const date = new Date(r.createdAt);
          return date >= currStart && date < tomorrowStart;
        }
      );
      const prev = measurements.filter((r) => {
        const t = new Date(r.createdAt).getTime();
        return t >= prevStart.getTime() && t < currStart.getTime();
      });

      const pts: ChartPoint[] = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date(todayStart);
        d.setDate(todayStart.getDate() - i);
        const key = toDayKey(d);
        const dayRecs = curr.filter((r) => toDayKey(r.createdAt) === key);
        const label = `${d.getDate()}/${d.getMonth() + 1}`;
        if (dayRecs.length === 0) {
          pts.push({ label, value: null, count: 0 });
        } else {
          const vals = dayRecs.map((x) => x.value);
          pts.push({
            label,
            value: Math.max(...vals),
            count: dayRecs.length,
          });
        }
      }

      return {
        currentRecords: curr,
        previousRecords: prev,
        chartPoints: pts,
        periodLabel: 'Últimos 30 dias',
        prevLabel: '30 dias anteriores',
      };
    }, [records, period]);

  const currentStats = useMemo(
    () =>
      summarizeGlucoseMeasurements(currentRecords, settings.targetMin, settings.targetMax),
    [currentRecords, settings.targetMin, settings.targetMax]
  );

  const previousStats = useMemo(
    () =>
      summarizeGlucoseMeasurements(
        previousRecords,
        settings.targetMin,
        settings.targetMax
      ),
    [previousRecords, settings.targetMin, settings.targetMax]
  );

  const trend = useMemo(
    () =>
      computeDiabetesTrend(
        currentStats,
        previousStats,
        settings.targetMax,
        prevLabel
      ),
    [currentStats, previousStats, settings.targetMax, prevLabel]
  );

  const W = chartWidth;
  const H = W < 420 ? 220 : 260;
  const PAD_L = 46;
  const PAD_R = 23;
  const PAD_T = 20;
  const PAD_B = 34;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const labelCount = Math.min(chartPoints.length, Math.max(2, Math.floor(plotW / 48) + 1));
  const labelIndices = new Set(
    Array.from({ length: labelCount }, (_, index) =>
      Math.round(index * (chartPoints.length - 1) / Math.max(1, labelCount - 1))
    )
  );


  const validValues = chartPoints
    .map((p) => p.value)
    .filter((v): v is number => v !== null);
  const yMin = Math.min(50, settings.targetMin - 15, ...validValues);
  const yMax = Math.max(240, settings.targetMax + 40, ...validValues);

  const toY = (val: number) =>
    PAD_T + ((yMax - val) / Math.max(1, yMax - yMin)) * plotH;
  const toX = (idx: number) =>
    chartPoints.length <= 1
      ? PAD_L + plotW / 2
      : PAD_L + (idx / (chartPoints.length - 1)) * plotW;

  const targetTopY = toY(settings.targetMax);
  const targetBottomY = toY(settings.targetMin);

  const lineCoords = chartPoints
    .map((p, idx) =>
      p.value !== null ? { idx, x: toX(idx), y: toY(p.value), point: p } : null
    )
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const polylinePoints = lineCoords.map((c) => `${c.x},${c.y}`).join(' ');
  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add('(prefers-reduced-motion: no-preference)', () => {
        const line = chartRef.current?.querySelector<SVGPolylineElement>(
          '[data-draw-chart]'
        );
        if (!line) return;
        const length = line.getTotalLength();
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(line, {
          strokeDashoffset: 0,
          duration: 0.8,
          ease: 'power2.out',
        });
      });
      return () => motion.revert();
    },
    { scope: chartRef, dependencies: [chartPoints], revertOnUpdate: true }
  );
  const areaPath =
    lineCoords.length > 1
      ? `M ${lineCoords[0].x},${PAD_T + plotH} ` +
        lineCoords.map((c) => `L ${c.x},${c.y}`).join(' ') +
        ` L ${lineCoords[lineCoords.length - 1].x},${PAD_T + plotH} Z`
      : '';

  const totalCount = Math.max(1, currentStats.count);
  const pctHypo = Math.round((currentStats.hypoCount / totalCount) * 100);
  const pctNormal = Math.round((currentStats.normalCount / totalCount) * 100);
  const pctElevated = Math.round((currentStats.elevatedCount / totalCount) * 100);
  const pctHigh = Math.round((currentStats.highCount / totalCount) * 100);

  const aboveTarget = currentRecords
    .filter((record) => record.value > settings.targetMax)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const hasReadingsWithoutPhase = currentRecords.some((record) => record.meal && !readingPhase(record.mealPeriod));

  const trendColor =
    trend.tone === 'danger'
      ? 'var(--status-high)'
      : trend.tone === 'success'
        ? 'var(--status-target)'
        : 'var(--brand-ink)';

  return (
    <div className="page-stack">
      <PageHeader title="Métricas de glicemia" description="Acompanhe as maiores leituras e os registros acima da meta.">
        <div className="segmented-control" role="group" aria-label="Período das métricas">
          <button
            type="button"
            className={period === 'daily' ? 'active' : ''}
            aria-pressed={period === 'daily'}
            onClick={() => {
              setPeriod('daily');
              setHoveredIdx(null);
            }}
          >
            Diário
          </button>
          <button
            type="button"
            className={period === 'weekly' ? 'active' : ''}
            aria-pressed={period === 'weekly'}
            onClick={() => {
              setPeriod('weekly');
              setHoveredIdx(null);
            }}
          >
            Semanal
          </button>
          <button
            type="button"
            className={period === 'monthly' ? 'active' : ''}
            aria-pressed={period === 'monthly'}
            onClick={() => {
              setPeriod('monthly');
              setHoveredIdx(null);
            }}
          >
            Mensal
          </button>
        </div>
      </PageHeader>

      {/* Diabetes Trend Alert Banner */}
      <div className={`trend-banner ${trend.tone}`}>
        <div className="trend-icon-box" style={{ color: trendColor }}>
          <TrendIcon direction={trend.direction} size={24} color={trendColor} />
        </div>
        <div className="trend-text">
          <strong>{trend.title}</strong>
          <p>{trend.description}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid-4">
        <div className="kpi-card">
          <span className="kpi-label">Média Glicêmica</span>
          <strong className="kpi-val cobalt">
            {currentStats.count > 0 ? `${currentStats.average}` : '--'}
          </strong>
          <span className="kpi-sub">mg/dL</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Leituras na faixa</span>
          <strong className="kpi-val green">
            {currentStats.count > 0 ? `${currentStats.inRangePercent}%` : '--'}
          </strong>
          <span className="kpi-sub">
            Meta {settings.targetMin}–{settings.targetMax}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Mínima / Máxima</span>
          <strong className="kpi-val">
            {currentStats.count > 0
              ? `${currentStats.min} / ${currentStats.max}`
              : '--'}
          </strong>
          <span className="kpi-sub">{currentStats.count} leituras</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Leituras acima da meta</span>
          <strong className="kpi-val orange">{aboveTarget.length}</strong>
          <span className="kpi-sub">Acima de {settings.targetMax} mg/dL</span>
        </div>
      </div>

      {/* Trend Line Chart */}
      <section className="card-surface">
        <div className="section-header">
          <div>
            <h2 id="glucose-chart-title">{period === 'daily' ? 'Leituras de hoje' : `Máximas diárias · ${periodLabel}`}</h2>
            <p className="section-sub" id="glucose-chart-description">
              A faixa destacada marca a meta ({settings.targetMin}–{settings.targetMax} mg/dL). Use Tab para explorar os pontos.
            </p>
          </div>
          {hoveredIdx !== null && chartPoints[hoveredIdx]?.value != null && (
            <div className="chart-hover-badge" role="status" aria-live="polite">
              {chartPoints[hoveredIdx].label}:{' '}
              <strong>{chartPoints[hoveredIdx].value} mg/dL</strong>
              {chartPoints[hoveredIdx].detail && <span> · {chartPoints[hoveredIdx].detail}</span>}
            </div>
          )}
        </div>

        <div className="svg-chart-wrap" ref={chartRef}>
          {lineCoords.length === 0 ? (
            <p className="empty-state">Nenhuma leitura neste período.</p>
          ) : (
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="svg-chart"
              role="group"
              aria-labelledby="glucose-chart-title"
              aria-describedby="glucose-chart-description"
            >
              <defs>
                <linearGradient id="glucoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--blue-700)" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="var(--blue-700)" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              <rect
                x={PAD_L}
                y={targetTopY}
                width={plotW}
                height={Math.max(4, targetBottomY - targetTopY)}
                fill="var(--status-target-bg)"
                opacity="0.82"
                rx="4"
              />

              {Array.from(new Set([settings.targetMin, settings.targetMax, 250])).map((val) => {
                if (val < yMin || val > yMax) return null;
                const y = toY(val);
                return (
                  <g key={val}>
                    <line
                      x1={PAD_L}
                      y1={y}
                      x2={W - PAD_R}
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={PAD_L - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="var(--text-muted)"
                      fontWeight="700"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#glucoAreaGrad)" />}

              {lineCoords.length > 1 && (
                <polyline
                  fill="none"
                  stroke="var(--blue-600)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                  data-draw-chart
                />
              )}

              {lineCoords.map((c) => {
                const isOver = (c.point.value ?? 0) > settings.targetMax;
                const isLow = (c.point.value ?? 0) < settings.targetMin;
                const dotColor = isOver
                  ? 'var(--status-high)'
                  : isLow
                    ? 'var(--status-low)'
                    : 'var(--status-target)';
                const isHovered = hoveredIdx === c.idx;
                const statusLabel = isOver
                  ? 'acima da meta'
                  : isLow
                    ? 'abaixo da meta'
                    : 'na meta';
                return (
                  <g
                    key={c.idx}
                    role="img"
                    tabIndex={0}
                    aria-label={`${c.point.label}${c.point.detail ? ` · ${c.point.detail}` : ''}: ${c.point.value ?? 0} mg/dL, ${statusLabel}, ${c.point.count} ${c.point.count === 1 ? 'leitura' : 'leituras'}`}
                    onMouseEnter={() => setHoveredIdx(c.idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(c.idx)}
                    onBlur={() => setHoveredIdx(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    {isOver ? (
                      <path
                        d={`M ${c.x} ${c.y - (isHovered ? 8 : 6)} L ${c.x + (isHovered ? 8 : 6)} ${c.y} L ${c.x} ${c.y + (isHovered ? 8 : 6)} L ${c.x - (isHovered ? 8 : 6)} ${c.y} Z`}
                        fill={dotColor}
                        stroke="var(--surface)"
                        strokeWidth="2.5"
                      />
                    ) : isLow ? (
                      <path
                        d={`M ${c.x} ${c.y + (isHovered ? 8 : 6)} L ${c.x - (isHovered ? 8 : 6)} ${c.y - (isHovered ? 6 : 5)} L ${c.x + (isHovered ? 8 : 6)} ${c.y - (isHovered ? 6 : 5)} Z`}
                        fill={dotColor}
                        stroke="var(--surface)"
                        strokeWidth="2.5"
                      />
                    ) : (
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={isHovered ? 7 : 5}
                        fill={dotColor}
                        stroke="var(--surface)"
                        strokeWidth="2.5"
                      />
                    )}
                  </g>
                );
              })}

              {chartPoints.map((p, idx) => {
                if (!labelIndices.has(idx)) return null;
                return (
                  <text
                    key={idx}
                    x={toX(idx)}
                    y={H - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--text-muted)"
                    fontWeight="700"
                  >
                    {p.label}
                  </text>
                );
              })}
            </svg>
          )}
        </div>
      </section>

      <section className="card-surface" aria-labelledby="meal-averages-title">
        <h2 id="meal-averages-title">Média por refeição (mg/dL)</h2>
        <table className="reading-table meal-table" aria-labelledby="meal-averages-title">
          <thead>
            <tr>
              <th scope="col">Refeição</th>
              <th scope="col">Antes</th>
              <th scope="col">Depois</th>
              {hasReadingsWithoutPhase && <th scope="col">Avulsa</th>}
            </tr>
          </thead>
          <tbody>
            {ALL_MEAL_PERIODS.map((meal) => (
              <tr key={meal}>
                <th scope="row">{MEAL_META[meal].label}</th>
                <td>{averageGlucoseForMeal(currentRecords, `${meal}_BEFORE`) ?? '—'}</td>
                <td>{averageGlucoseForMeal(currentRecords, `${meal}_AFTER`) ?? '—'}</td>
                {hasReadingsWithoutPhase && <td>{averageGlucoseForMeal(currentRecords, meal) ?? '—'}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Time In Range + Breakdown Grid */}
      <div className="metrics-two-col">
        <section className="card-surface">
          <h2>Distribuição das leituras</h2>
          <p className="section-sub">
            Proporção de leituras por faixa clínica
          </p>

          {currentStats.count === 0 ? (
            <p className="empty-state">Nenhuma leitura neste período.</p>
          ) : (
            <>
              <div className="tir-bar">
                {pctHypo > 0 && (
                  <div
                    className="tir-seg hypo"
                    style={{ width: `${pctHypo}%` }}
                    title={`Hipoglicemia: ${pctHypo}%`}
                  />
                )}
                {pctNormal > 0 && (
                  <div
                    className="tir-seg normal"
                    style={{ width: `${pctNormal}%` }}
                    title={`Na Faixa: ${pctNormal}%`}
                  />
                )}
                {pctElevated > 0 && (
                  <div
                    className="tir-seg elevated"
                    style={{ width: `${pctElevated}%` }}
                    title={`Elevada: ${pctElevated}%`}
                  />
                )}
                {pctHigh > 0 && (
                  <div
                    className="tir-seg high"
                    style={{ width: `${pctHigh}%` }}
                    title={`Hiperglicemia: ${pctHigh}%`}
                  />
                )}
              </div>

              <div className="tir-legend-list">
                <div className="tir-legend-row">
                  <span className="dot normal" />
                  <span>Na Faixa ({settings.targetMin}–{settings.targetMax})</span>
                  <strong>{pctNormal}% ({currentStats.normalCount})</strong>
                </div>
                <div className="tir-legend-row">
                  <span className="dot elevated" />
                  <span>Elevada ({settings.targetMax + 1}–250)</span>
                  <strong>{pctElevated}% ({currentStats.elevatedCount})</strong>
                </div>
                <div className="tir-legend-row">
                  <span className="dot high" />
                  <span>Hiperglicemia (&gt; 250)</span>
                  <strong>{pctHigh}% ({currentStats.highCount})</strong>
                </div>
                <div className="tir-legend-row">
                  <span className="dot hypo" />
                  <span>Hipoglicemia (&lt; {settings.targetMin})</span>
                  <strong>{pctHypo}% ({currentStats.hypoCount})</strong>
                </div>
              </div>
            </>
          )}
        </section>

        <section className="card-surface">
          <h2>Leituras acima da meta</h2>
          <p className="section-sub">Registros superiores a {settings.targetMax} mg/dL no período.</p>
          {aboveTarget.length === 0 ? (
            <p className="empty-state">
              {currentRecords.length ? 'Nenhuma leitura acima da meta.' : 'Sem leituras neste período.'}
            </p>
          ) : (
            <ul className="peak-list">
              {aboveTarget.map((record) => (
                <li key={record.id}>
                  <strong>{record.value} mg/dL</strong>
                  <span>{formatFullDate(record.createdAt)} às {formatTime(record.createdAt)}</span>
                  {record.meal && <span>
                    {MEAL_META[record.meal].label} · {readingPhase(record.mealPeriod) ?? 'Avulsa'}
                  </span>}
                  <span>{record.source ? SOURCE_META[record.source].label : 'Origem não informada'}</span>
                </li>
              ))}
            </ul>
          )}
          <h2>Canais de registro</h2>
          <div className="channel-pills-row">
            {ALL_SOURCES.map((src) => {
              const count = currentRecords.filter((r) => r.source === src).length;
              const meta = SOURCE_META[src];
              return (
                <div
                  key={src}
                  className="channel-mini-pill"
                  style={{ borderColor: meta.border, backgroundColor: meta.bg }}
                >
                  <PlatformIcon source={src} size={16} />
                  <span style={{ color: meta.color }}>
                    {meta.label}: <strong>{count}</strong>
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
