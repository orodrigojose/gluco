import type { Theme } from '../../application/settings';

const THEME_KEY = 'glucolog-theme';

export function loadTheme(): Theme | null {
  const savedTheme = localStorage.getItem(THEME_KEY);
  return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null;
}

export function saveTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme);
}
