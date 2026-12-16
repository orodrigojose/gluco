export interface ApiConnection {
  apiBaseUrl: string;
  token: string | null;
}

export interface AppSettings extends ApiConnection {
  targetMin: number;
  targetMax: number;
  dailyGoal: number;
  userEmail: string;
}

export const DEFAULT_API_URL = '/api';

export type Theme = 'light' | 'dark';

export interface SettingsStore {
  load(): AppSettings;
  save(settings: AppSettings): void;
}

interface PreferencesForm {
  apiUrl: string;
  targetMin: string;
  targetMax: string;
  dailyGoal: string;
}

export function updatePreferences(
  current: AppSettings,
  { apiUrl, targetMin, targetMax, dailyGoal }: PreferencesForm,
): AppSettings {
  return {
    ...current,
    apiBaseUrl: apiUrl.trim() || DEFAULT_API_URL,
    targetMin: Math.max(40, Math.min(120, Number(targetMin) || 70)),
    targetMax: Math.max(120, Math.min(300, Number(targetMax) || 180)),
    dailyGoal: Math.max(1, Math.min(12, Number(dailyGoal) || 4)),
  };
}
