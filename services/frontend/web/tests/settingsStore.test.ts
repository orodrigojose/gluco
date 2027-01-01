import { expect, test } from 'bun:test';
import { loadInitialSettings } from '../src/infrastructure/storage/settingsStore';

const key = 'gluco_desktop_settings_v1';

test('discards legacy credentials and keeps only numeric preferences', () => {
  const storage = memoryStorage();
  storage.setItem(key, JSON.stringify({
    token: 'old-session',
    userEmail: 'ana@example.test',
    targetMin: 75,
    targetMax: 165,
    dailyGoal: 5,
    apiBaseUrl: 'https://example.test',
  }));
  storage.setItem('glucolog-theme', 'dark');

  const preferences = { targetMin: 75, targetMax: 165, dailyGoal: 5 };
  const expected = { ...preferences, apiBaseUrl: '/api', userEmail: '', token: null };
  expect(loadInitialSettings(storage)).toEqual(expected);
  expect(JSON.parse(storage.getItem(key)!)).toEqual(preferences);
  expect(storage.getItem('glucolog-theme')).toBe('dark');
  expect(loadInitialSettings(storage)).toEqual(expected);
});

test('discards corrupt settings without restoring a session', () => {
  const storage = memoryStorage();
  storage.setItem(key, '{"token":"old-session"');
  expect(loadInitialSettings(storage).token).toBeNull();
  expect(storage.getItem(key)).toBeNull();
});

function memoryStorage() {
  const entries = new Map<string, string>();
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
    removeItem: (key: string) => { entries.delete(key); },
  };
}
