import { DEFAULT_API_URL } from '../../application/settings';
import type { AppSettings, SettingsStore } from '../../application/settings';

const SETTINGS_KEY = 'gluco_desktop_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  apiBaseUrl: DEFAULT_API_URL,
  targetMin: 70,
  targetMax: 180,
  dailyGoal: 4,
  userEmail: 'example@glucolog.com',
  token: null,
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const saved = JSON.parse(raw) as Partial<AppSettings>;
    const savedApiUrl = saved.apiBaseUrl?.replace(/\/+$/, '');
    const usesDefaultApi = !savedApiUrl || savedApiUrl === DEFAULT_API_URL || savedApiUrl === 'http://localhost:8080';
    return {
      apiBaseUrl: DEFAULT_API_URL,
      targetMin: saved.targetMin ?? DEFAULT_SETTINGS.targetMin,
      targetMax: saved.targetMax ?? DEFAULT_SETTINGS.targetMax,
      dailyGoal: saved.dailyGoal ?? DEFAULT_SETTINGS.dailyGoal,
      userEmail: saved.userEmail ?? DEFAULT_SETTINGS.userEmail,
      token: usesDefaultApi ? saved.token ?? null : null,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export const settingsStore: SettingsStore = { load: loadSettings, save: saveSettings };
