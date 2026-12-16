export type Source = 'WHATSAPP' | 'TELEGRAM' | 'WEB';

export type MealPeriod = 'BREAKFAST' | 'LUNCH' | 'SNACK' | 'DINNER';

export type MealReadingPeriod = MealPeriod | `${MealPeriod}_BEFORE` | `${MealPeriod}_AFTER`;

export interface MealReading {
  mealPeriod: MealReadingPeriod | null;
  value: number;
}

export interface GlucoseMeasurement extends MealReading {
  id: string;
  source: Source | null;
  meal: MealPeriod | null;
  createdAt: string;
}

export interface MealMeasurements {
  beforeMeal?: number | null;
  afterMeal?: number | null;
  insulinUnits?: number | null;
}

export interface GlucoseRecord extends MealMeasurements {
  id: string;
  value: number | null;
  readings?: MealReading[];
  source: Source | null;
  message?: string | null;
  note?: string | null;
  recommendation?: string | null;
  mealPeriod?: MealPeriod | null;
  createdAt: string;
  updatedAt?: string | null;
}

export type GlucoseLevel = 'hypo' | 'normal' | 'elevated' | 'high';
