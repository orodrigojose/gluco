import { useId } from 'react';
import { Apple } from 'lucide-react';
import type { GlucoseRecord, MealPeriod } from '../../domain/glucose';
import { ALL_MEAL_PERIODS, mealGlucose } from '../../domain/glucoseStatistics';
import { formatInsulinUnits, formatTime, MEAL_META } from '../glucoseFormatter';

const marks = { BREAKFAST: 'breakfast', LUNCH: 'lunch', DINNER: 'dinner' } as const;

function MealMark({ period }: { period: MealPeriod }) {
  if (period === 'SNACK') return <span className="meal-mark meal-mark-snack" aria-hidden="true"><Apple size={22} /></span>;
  const name = marks[period];
  return (
    <span className={`meal-mark meal-mark-${name}`} aria-hidden="true">
      <img className="mark-base" src={`/glucolog/${name}-base.svg`} alt="" />
      <img className="mark-face" src={`/glucolog/${name}-face.svg`} alt="" />
      <img className="mark-symbol" src={`/glucolog/${name}-symbol.svg`} alt="" />
    </span>
  );
}

function TrailLine({ expanded }: { expanded: boolean }) {
  const maskId = useId();
  const curve = 'M38 51 C38 90 52 100 107 100 H242 C289 100 312 115 312 153 C312 191 291 202 243 202 H120 C72 202 45 211 45 255';
  const path = expanded ? curve + ' V357' : curve;

  return (
    <svg className="trail-line" viewBox={expanded ? '0 0 350 408' : '0 0 350 306'}
      preserveAspectRatio="none" fill="none" strokeLinecap="round" aria-hidden="true">
      <mask id={maskId}>
        <path className="trail-ink" d={path} pathLength="1" stroke="white" strokeWidth="14" />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path d={path} stroke="#DCE8FC" strokeWidth="10" />
        <path d={path} stroke="#A8C1EF" strokeWidth="2" strokeDasharray="2 7" />
      </g>
    </svg>
  );
}

export function MealTrail({ records, latestId }: { records: GlucoseRecord[]; latestId?: string }) {
  const hasSnack = records.some((record) => record.mealPeriod === 'SNACK');
  return (
    <div className="meal-trail" data-metric-motion>
      <TrailLine expanded={hasSnack} />
      <ol>
        {ALL_MEAL_PERIODS.filter((period) => period !== 'SNACK' || hasSnack).map((period) => {
          const record = records.find((reading) => reading.mealPeriod === period);
          const { before, after } = mealGlucose(record);
          const active = record?.id != null && record.id === latestId;
          const time = record ? formatTime(record.createdAt) : null;
          return (
            <li className={`trail-stop trail-${period.toLowerCase()}`} key={period}>
              <MealMark period={period} />
              <div className="trail-card" data-latest={active || undefined}>
                <div className="trail-card-heading">
                  <h3>{MEAL_META[period].label}</h3>
                  {active && <span>Mais recente</span>}
                </div>
                <dl>
                  <div><dt>Antes{before != null && time ? ` · ${time}` : ''}</dt><dd>{before != null ? `${before} mg/dL` : 'Sem registro'}</dd></div>
                  <div><dt>Depois{after != null && time ? ` · ${time}` : ''}</dt><dd>{after != null ? `${after} mg/dL` : 'Sem registro'}</dd></div>
                  {record?.value != null && <div><dt>Avulsa{time ? ` · ${time}` : ''}</dt><dd>{record.value} mg/dL</dd></div>}
                  {record?.insulinUnits != null && <div><dt>Insulina</dt><dd>{formatInsulinUnits(record.insulinUnits)}</dd></div>}
                </dl>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
