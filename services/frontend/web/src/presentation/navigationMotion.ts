import { flushSync } from 'react-dom';
import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';

function canAnimateTransition() {
  return typeof document.startViewTransition === 'function'
    && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
}

export function useDiaryNavigation() {
  const navigate = useNavigate();

  function goTo(to: string, replace = false) {
    const navigateToPage = () => { void navigate(to, { replace }); };
    if (!canAnimateTransition() || window.location.pathname === to) {
      navigateToPage();
      return;
    }

    // The browser captures the destination after this callback commits the route.
    document.startViewTransition(() => flushSync(navigateToPage));
  }

  function transitionLink(event: MouseEvent<HTMLAnchorElement>, replace = false) {
    const link = event.currentTarget;
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        (link.target && link.target !== '_self') ||
        link.hasAttribute('download') || !canAnimateTransition()) return;

    const destination = new URL(link.href);
    if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;

    event.preventDefault();
    goTo(destination.pathname + destination.search + destination.hash, replace);
  }

  return { goTo, transitionLink };
}

export function transitionTheme(button: HTMLButtonElement, update: () => void) {
  if (!canAnimateTransition() || !CSS.supports('selector(:active-view-transition-type(theme))')) {
    update();
    return;
  }

  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const style = document.documentElement.style;
  style.setProperty('--theme-origin', `${x}px ${y}px`);
  style.setProperty('--theme-radius', `${Math.ceil(radius)}px`);

  document.startViewTransition({
    types: ['theme'],
    update: () => flushSync(update),
  });
}
