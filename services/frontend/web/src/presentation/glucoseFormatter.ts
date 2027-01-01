import type { GlucoseLevel, MealPeriod, MealReadingPeriod, Source } from '../domain/glucose';
import { classifyGlucose, compareGlucosePeriods, SEVERE_HYPOGLYCEMIA_LIMIT } from '../domain/glucoseStatistics';
import type { PeriodStats } from '../domain/glucoseStatistics';

export const GLUCO_PALETTE = {
  cobalt: '#012589',
  cobaltMid: '#1744C8',
  cobaltLight: '#2563EB',
  iceBlue: '#EEF4FF',
  iceBorder: '#C7D7FE',
  lcdBg: '#EEF4FF',
  lcdText: '#14233B',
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
    label: 'Web',
    color: '#0B2C9F',
    bg: '#DBEAFE',
    border: '#93C5FD',
  },
};

export const MEAL_META: Record<
  MealPeriod,
  { label: string; short: string; order: number; color: string }
> = {
  BREAKFAST: {
    label: 'Café da manhã',
    short: 'Café',
    order: 0,
    color: '#D97706',
  },
  LUNCH: {
    label: 'Almoço',
    short: 'Almoço',
    order: 1,
    color: '#0B2C9F',
  },
  SNACK: {
    label: 'Lanche',
    short: 'Lanche',
    order: 2,
    color: '#0284C7',
  },
  DINNER: {
    label: 'Jantar',
    short: 'Jantar',
    order: 3,
    color: '#4F46E5',
  },
};

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
});
const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const monthYearFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
});

export function formatTime(date: Date | string): string {
  return timeFormatter.format(typeof date === 'string' ? new Date(date) : date);
}

export function formatFullDate(date: Date | string): string {
  return fullDateFormatter.format(typeof date === 'string' ? new Date(date) : date);
}

export function formatMonthYear(date: Date): string {
  return monthYearFormatter.format(date);
}

export function readingPhase(period: MealReadingPeriod | null) {
  if (period?.endsWith('_BEFORE')) return 'Antes';
  if (period?.endsWith('_AFTER')) return 'Depois';
  return null;
}

export function formatInsulinUnits(units: number) {
  return `${units.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} U`;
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
      description: 'Adicione leituras para acompanhar a tendência da sua glicemia.',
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
      description: `Ainda não há dados do ${periodLabel} para comparar variação.`,
      tone: isHigh ? 'danger' : 'success',
    };
  }

  const { direction, delta } = compareGlucosePeriods(current, previous, targetMax);

  if (direction === 'rising') {
    return {
      direction: 'rising',
      delta,
      title: `Atenção: glicemia em alta (+${delta} mg/dL)`,
      description: `A média subiu de ${previous.average} para ${current.average} mg/dL em relação ao ${periodLabel}. Vale revisar alimentação e horários.`,
      tone: 'danger',
    };
  }

  if (direction === 'falling') {
    return {
      direction: 'falling',
      delta,
      title: `Evolução positiva: glicemia em queda (${delta} mg/dL)`,
      description: `A média reduziu de ${previous.average} para ${current.average} mg/dL em comparação ao ${periodLabel}.`,
      tone: 'success',
    };
  }

  return {
    direction: 'stable',
    delta,
    title: `Glicemia estável (${delta >= 0 ? `+${delta}` : delta} mg/dL)`,
    description: `Média atual de ${current.average} mg/dL mantendo padrão próximo ao ${periodLabel} (${previous.average} mg/dL).`,
    tone: current.average > targetMax ? 'danger' : 'info',
  };
}

const statusDisplay: Record<GlucoseLevel, { label: string; color: string; bgColor: string }> = {
  hypo: { label: 'Hipoglicemia', color: 'var(--status-low)', bgColor: 'var(--status-low-bg)' },
  normal: { label: 'Na Faixa', color: 'var(--status-target)', bgColor: 'var(--status-target-bg)' },
  elevated: { label: 'Elevada', color: 'var(--accent-apricot)', bgColor: 'var(--accent-apricot-soft)' },
  high: { label: 'Hiperglicemia', color: 'var(--status-high)', bgColor: 'var(--status-high-bg)' },
};

export function getGlucoseStatus(value: number, targetMin = 70, targetMax = 180) {
  const level = classifyGlucose(value, targetMin, targetMax);
  const display = statusDisplay[level];
  return {
    ...display,
    level,
    label: level === 'hypo' && value < SEVERE_HYPOGLYCEMIA_LIMIT ? 'Hipoglicemia Grave' : display.label,
    borderColor: display.color,
  };
}
