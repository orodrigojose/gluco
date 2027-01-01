import type { GlucoseLevel, GlucoseMeasurement, GlucoseRecord, MealPeriod, MealReading, MealReadingPeriod, Source } from './glucose';

export const ALL_SOURCES: Source[] = ['WHATSAPP', 'TELEGRAM', 'WEB'];
export const ALL_MEAL_PERIODS: MealPeriod[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];
export const SEVERE_HYPOGLYCEMIA_LIMIT = 54;

export function classifyGlucose(
  value: number,
  targetMin = 70,
  targetMax = 180
): GlucoseLevel {
  if (value < targetMin) return 'hypo';
  if (value <= targetMax) return 'normal';
  if (value <= 250) return 'elevated';
  return 'high';
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function startOfWeek(date: Date): Date {
  const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return addDays(midnight, -((midnight.getDay() + 6) % 7));
}

export function toDayKey(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function estimateA1C(avgGlucose: number): number | null {
  if (!avgGlucose || avgGlucose <= 0) return null;
  return Number(((avgGlucose + 46.7) / 28.7).toFixed(1));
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
  a1c: number | null;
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

export function countGlucoseMeasurements(record: GlucoseRecord): number {
  return (record.readings ?? readingsFromFields(record)).length;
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
      a1c: null,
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
    const lvl = classifyGlucose(r.value, targetMin, targetMax);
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

export function compareGlucosePeriods(
  current: PeriodStats,
  previous: PeriodStats,
  targetMax: number,
): { direction: 'rising' | 'falling' | 'stable'; delta: number } {
  const delta = current.average - previous.average;
  if (delta >= 15 || (current.average > targetMax && delta > 5)) return { direction: 'rising', delta };
  if (delta <= -15 || (previous.average > targetMax && delta <= -8)) return { direction: 'falling', delta };
  return { direction: 'stable', delta };
}
