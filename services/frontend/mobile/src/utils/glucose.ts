import type { ImageSourcePropType } from 'react-native';
import type {
  GlucoseLevel,
  GlucoseMeasurement,
  GlucoseRecord,
  GlucoseStatusInfo,
  MealPeriod,
  MealReading,
  MealReadingPeriod,
  Source,
} from '@/types/gluco';

export const GLUCO_COLORS = {
  cobalt: '#0B2C9F',
  cobaltMid: '#1542C9',
  cobaltDark: '#081F73',
  iceBlue: '#EEF4FF',
  iceBorder: '#C7D7FE',
  lcdBg: '#EEF4FF',
  lcdBorder: '#C7D7FE',
  lcdText: '#0F172A',
  green: '#16A34A',
  amber: '#D97706',
  red: '#DC2626',
  bg: '#F5F8FF',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#DBE5F5',
  text: '#0F172A',
  textMuted: '#64748B',
};

export const SOURCE_META: Record<
  Source,
  { label: string; color: string; bg: string; border: string }
> = {
  WHATSAPP: {
    label: 'WhatsApp',
    color: '#15803D',
    bg: '#DCFCE7',
    border: '#86EFAC',
  },
  TELEGRAM: {
    label: 'Telegram',
    color: '#0369A1',
    bg: '#E0F2FE',
    border: '#7DD3FC',
  },
  WEB: {
    label: 'Web / App',
    color: '#0B2C9F',
    bg: '#DBEAFE',
    border: '#93C5FD',
  },
};

export const MEAL_META: Record<
  MealPeriod,
  { label: string; short: string; color: string }
> = {
  BREAKFAST: {
    label: 'Café da Manhã',
    short: 'Café',
    color: '#D97706',
  },
  LUNCH: {
    label: 'Almoço',
    short: 'Almoço',
    color: '#0B2C9F',
  },
  SNACK: {
    label: 'Lanche',
    short: 'Lanche',
    color: '#0284C7',
  },
  DINNER: {
    label: 'Jantar',
    short: 'Jantar',
    color: '#4F46E5',
  },
};

export const ALL_SOURCES: Source[] = ['WHATSAPP', 'TELEGRAM', 'WEB'];
export const ALL_MEAL_PERIODS: MealPeriod[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

export function getMascotSource(
  value: number | null,
  targetMin = 70,
  targetMax = 180
): ImageSourcePropType {
  if (value === null) return require('../../assets/images/mascots/4.png');
  if (value < 54 || value > 250) return require('../../assets/images/mascots/2.png');
  if (value < targetMin) return require('../../assets/images/mascots/1.png');
  if (value <= targetMax) return require('../../assets/images/mascots/3.png');
  return require('../../assets/images/mascots/5.png');
}

export function getGlucoseStatus(
  value: number,
  targetMin = 70,
  targetMax = 180
): GlucoseStatusInfo {
  if (value < targetMin) {
    return {
      level: 'hypo',
      label: value < 54 ? 'Hipoglicemia Grave' : 'Hipoglicemia',
      color: '#B91C1C',
      bgColor: '#FEE2E2',
      borderColor: '#FCA5A5',
    };
  }
  if (value <= targetMax) {
    return {
      level: 'normal',
      label: 'Na Faixa',
      color: '#15803D',
      bgColor: '#DCFCE7',
      borderColor: '#86EFAC',
    };
  }
  if (value <= 250) {
    return {
      level: 'elevated',
      label: 'Elevada',
      color: '#B45309',
      bgColor: '#FEF3C7',
      borderColor: '#FCD34D',
    };
  }
  return {
    level: 'high',
    label: 'Hiperglicemia',
    color: '#B91C1C',
    bgColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  };
}

export function toDayKey(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTime(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function formatShortWeekday(d: Date): string {
  return WEEKDAYS_SHORT_PT[d.getDay()];
}

export function formatMonthYear(d: Date): string {
  return `${MONTHS_PT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTodayHeader(d: Date): string {
  return `${WEEKDAYS_SHORT_PT[d.getDay()]}, ${d.getDate()} de ${MONTHS_PT[d.getMonth()]}`;
}

export function estimateA1C(avgGlucose: number): string {
  if (!avgGlucose || avgGlucose <= 0) return '--';
  return ((avgGlucose + 46.7) / 28.7).toFixed(1);
}

export function calculateStreak(records: GlucoseRecord[]): {
  current: number;
  best: number;
} {
  if (records.length === 0) return { current: 0, best: 0 };
  const daySet = new Set(records.map((r) => toDayKey(r.createdAt)));

  let current = 0;
  const cursor = new Date();
  if (!daySet.has(toDayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (daySet.has(toDayKey(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const sortedDays = Array.from(daySet).sort();
  let best = 0;
  let run = 0;
  let prevTime: number | null = null;
  for (const key of sortedDays) {
    const [y, m, d] = key.split('-').map(Number);
    const t = new Date(y, m - 1, d).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevTime = t;
  }

  return { current, best };
}

export interface PeriodStats {
  count: number;
  average: number;
  min: number;
  max: number;
  inRangePercent: number;
  hypoCount: number;
  normalCount: number;
  elevatedCount: number;
  highCount: number;
  a1c: string;
}

function readingsFromFields({ mealPeriod, value, beforeMeal, afterMeal }: GlucoseRecord): MealReading[] {
  const readings: MealReading[] = [];
  if (value != null) readings.push({ mealPeriod: mealPeriod ?? null, value });
  if (mealPeriod && beforeMeal != null) {
    readings.push({ mealPeriod: `${mealPeriod}_BEFORE`, value: beforeMeal });
  }
  if (mealPeriod && afterMeal != null) {
    readings.push({ mealPeriod: `${mealPeriod}_AFTER`, value: afterMeal });
  }
  return readings;
}

export function glucoseMeasurements(records: GlucoseRecord[]): GlucoseMeasurement[] {
  return records.flatMap((record) =>
    (record.readings ?? readingsFromFields(record)).map((reading) => ({
      ...reading,
      id: `${record.id}-${reading.mealPeriod ?? 'unspecified'}`,
      source: record.source,
      meal: record.mealPeriod ?? null,
      createdAt: record.createdAt,
    }))
  );
}

export function readingPhase(period: MealReadingPeriod | null) {
  if (period?.endsWith('_BEFORE')) return 'Antes';
  if (period?.endsWith('_AFTER')) return 'Depois';
  return null;
}

export function averageGlucoseForMeal(
  measurements: GlucoseMeasurement[],
  period: MealReadingPeriod
): number | null {
  const readings = measurements.filter((measurement) => measurement.mealPeriod === period);
  return readings.length
    ? Math.round(readings.reduce((sum, reading) => sum + reading.value, 0) / readings.length)
    : null;
}

export function mealGlucose(record?: GlucoseRecord) {
  if (!record?.readings) {
    return { before: record?.beforeMeal, after: record?.afterMeal };
  }

  return {
    before: record.readings.find((reading) => reading.mealPeriod === `${record.mealPeriod}_BEFORE`)?.value,
    after: record.readings.find((reading) => reading.mealPeriod === `${record.mealPeriod}_AFTER`)?.value,
  };
}

export function latestGlucoseReading(records: GlucoseRecord[]) {
  for (const record of records) {
    const { before, after } = mealGlucose(record);
    const value = after ?? before ?? record.value;
    if (value != null) return { value, createdAt: record.createdAt };
  }
  return null;
}

export function formatInsulinUnits(units: number) {
  return `${units.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} U`;
}

export function computePeriodStats(
  records: GlucoseRecord[],
  targetMin = 70,
  targetMax = 180
): PeriodStats {
  return summarizeGlucoseMeasurements(glucoseMeasurements(records), targetMin, targetMax);
}

export function summarizeGlucoseMeasurements(
  measurements: GlucoseMeasurement[],
  targetMin = 70,
  targetMax = 180
): PeriodStats {
  if (measurements.length === 0) {
    return {
      count: 0,
      average: 0,
      min: 0,
      max: 0,
      inRangePercent: 0,
      hypoCount: 0,
      normalCount: 0,
      elevatedCount: 0,
      highCount: 0,
      a1c: '--',
    };
  }
  let sum = 0;
  let min = Infinity;
  let max = -Infinity;
  let hypoCount = 0;
  let normalCount = 0;
  let elevatedCount = 0;
  let highCount = 0;

  for (const r of measurements) {
    sum += r.value;
    if (r.value < min) min = r.value;
    if (r.value > max) max = r.value;
    const lvl: GlucoseLevel = getGlucoseStatus(r.value, targetMin, targetMax).level;
    if (lvl === 'hypo') hypoCount++;
    else if (lvl === 'normal') normalCount++;
    else if (lvl === 'elevated') elevatedCount++;
    else highCount++;
  }

  const average = Math.round(sum / measurements.length);
  return {
    count: measurements.length,
    average,
    min,
    max,
    inRangePercent: Math.round((normalCount / measurements.length) * 100),
    hypoCount,
    normalCount,
    elevatedCount,
    highCount,
    a1c: estimateA1C(average),
  };
}

export interface TrendInsight {
  direction: 'rising' | 'falling' | 'stable' | 'empty';
  delta: number;
  title: string;
  description: string;
  tone: 'danger' | 'success' | 'info';
}

export function computeDiabetesTrend(
  current: PeriodStats,
  previous: PeriodStats,
  targetMax = 180,
  periodLabel = 'período anterior'
): TrendInsight {
  if (current.count === 0) {
    return {
      direction: 'empty',
      delta: 0,
      title: 'Sem registros neste período',
      description: 'Adicione leituras para acompanhar a tendência da glicemia.',
      tone: 'info',
    };
  }

  if (previous.count === 0) {
    const isHigh = current.average > targetMax;
    return {
      direction: isHigh ? 'rising' : 'stable',
      delta: 0,
      title: isHigh
        ? `Média acima da meta (${current.average} mg/dL)`
        : `Média dentro da meta (${current.average} mg/dL)`,
      description: `Sem dados do ${periodLabel} para comparar variação.`,
      tone: isHigh ? 'danger' : 'success',
    };
  }

  const delta = current.average - previous.average;

  if (delta >= 15 || (current.average > targetMax && delta > 5)) {
    return {
      direction: 'rising',
      delta,
      title: `Atenção: glicemia em alta (+${delta} mg/dL)`,
      description: `Média subiu de ${previous.average} para ${current.average} mg/dL vs ${periodLabel}.`,
      tone: 'danger',
    };
  }

  if (delta <= -15 || (previous.average > targetMax && delta <= -8)) {
    return {
      direction: 'falling',
      delta,
      title: `Evolução positiva: em queda (${delta} mg/dL)`,
      description: `Média caiu de ${previous.average} para ${current.average} mg/dL vs ${periodLabel}.`,
      tone: 'success',
    };
  }

  return {
    direction: 'stable',
    delta,
    title: `Glicemia estável (${delta >= 0 ? `+${delta}` : delta} mg/dL)`,
    description: `Média atual de ${current.average} mg/dL próxima ao ${periodLabel} (${previous.average}).`,
    tone: current.average > targetMax ? 'danger' : 'info',
  };
}
