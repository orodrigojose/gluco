interface InstallPrompt extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const standalone = window.matchMedia('(display-mode: standalone)');
const changes = new EventTarget();
let promptEvent: InstallPrompt | undefined;
let installed = false;
let showThanks = false;
const THANKED_KEY = 'glucolog-install-thanked';

export function shouldThankInstaller() {
  return showThanks;
}

export function dismissThanks() {
  showThanks = false;
  changes.dispatchEvent(new Event('change'));
}

function confirmInstallation() {
  showThanks = true;
  try {
    localStorage.setItem(THANKED_KEY, 'true');
  } catch {
    // The confirmation still works without persistent storage.
  }
  markInstalled();
}

export function isInstalled() {
  return installed || standalone.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function subscribeInstall(listener: () => void) {
  changes.addEventListener('change', listener);
  standalone.addEventListener('change', listener);
  return () => {
    changes.removeEventListener('change', listener);
    standalone.removeEventListener('change', listener);
  };
}

function markInstalled() {
  installed = true;
  promptEvent = undefined;
  changes.dispatchEvent(new Event('change'));
}

export function initializeInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    promptEvent = event as InstallPrompt;
  });
  window.addEventListener('appinstalled', confirmInstallation, { once: true });

  // Some browsers only expose installation through standalone mode at launch.
  if (isInstalled()) {
    try {
      if (!localStorage.getItem(THANKED_KEY)) confirmInstallation();
    } catch {
      // Avoid repeating the greeting on every launch if storage is blocked.
    }
  }

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      console.warn('Gluco Log: modo offline indisponível.');
    });
  }
}

export async function requestInstall() {
  if (!promptEvent) return false;
  const event = promptEvent;
  promptEvent = undefined;
  try {
    const result = await event.prompt();
    if (result?.outcome === 'accepted') markInstalled();
    return true;
  } catch {
    return false;
  }
}
