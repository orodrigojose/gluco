import { DEFAULT_API_URL } from '../../application/settings';
import type { AppSettings } from '../../application/settings';

const SETTINGS_KEY = 'gluco_desktop_settings_v1';

type SettingsStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type Preferences = Pick<AppSettings, 'targetMin' | 'targetMax' | 'dailyGoal'>;

function readPreferences(storage: SettingsStorage): Partial<Preferences> {
  const raw = storage.getItem(SETTINGS_KEY);
  if (!raw) return {};

  try {
    const saved = JSON.parse(raw);
    const preferences = {
      targetMin: Number.isFinite(saved?.targetMin) ? saved.targetMin : undefined,
      targetMax: Number.isFinite(saved?.targetMax) ? saved.targetMax : undefined,
      dailyGoal: Number.isFinite(saved?.dailyGoal) ? saved.dailyGoal : undefined,
    };

    // Older versions stored credentials alongside preferences. Never restore them.
    const sanitized = JSON.stringify(preferences);
    if (raw !== sanitized) storage.setItem(SETTINGS_KEY, sanitized);
    return preferences;
  } catch {
    storage.removeItem(SETTINGS_KEY);
    return {};
  }
}

export function loadInitialSettings(storage?: SettingsStorage): AppSettings {
  const defaults: AppSettings = {
    apiBaseUrl: DEFAULT_API_URL,
    targetMin: 70,
    targetMax: 180,
    dailyGoal: 4,
    userEmail: '',
    token: null,
  };

  try {
    const preferences = readPreferences(storage ?? localStorage);
    return {
      ...defaults,
      targetMin: preferences.targetMin ?? defaults.targetMin,
      targetMax: preferences.targetMax ?? defaults.targetMax,
      dailyGoal: preferences.dailyGoal ?? defaults.dailyGoal,
    };
  } catch {
    return defaults;
  }
}
