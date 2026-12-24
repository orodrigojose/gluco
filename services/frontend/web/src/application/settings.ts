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
