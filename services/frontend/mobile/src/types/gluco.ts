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

export type MetricsPeriod = 'daily' | 'weekly' | 'monthly';

export type HeatmapMode = 'frequency' | 'quality';

export interface MealMeasurements {
  beforeMeal?: number | null;
  afterMeal?: number | null;
  insulinUnits?: number | null;
}

export interface GlucoseRecord extends MealMeasurements {
  id: string;
  value: number | null;
  readings?: MealReading[];
  source: Source;
  message?: string | null;
  note?: string | null;
  recommendation?: string | null;
  mealPeriod: MealPeriod;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateGlucosePayload extends MealMeasurements {
  source: Source;
  mealPeriod: MealPeriod;
  message?: string;
  note?: string;
  recommendation?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string | null;
}

export interface TokenResponseDTO {
  token: string;
  expirationTime: number;
}

export interface RegisterResponseDTO {
  id: string;
  email: string;
  username: string;
}

export interface AppSettings {
  apiBaseUrl: string;
  demoMode: boolean;
  targetMin: number;
  targetMax: number;
  dailyGoal: number;
  userEmail: string;
  token: string | null;
}

export type GlucoseLevel = 'hypo' | 'normal' | 'elevated' | 'high';

export interface GlucoseStatusInfo {
  level: GlucoseLevel;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}
