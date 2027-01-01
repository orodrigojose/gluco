import { useEffect } from 'react';
import type { RefObject } from 'react';

export function useContentReveal(root: RefObject<HTMLElement | null>, pathname?: string, contentReady = true) {
  useEffect(() => {
    const container = root.current;
    if (!container || !contentReady || typeof IntersectionObserver !== 'function') return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!motion.matches) return;

    const canDetectPageTransition = CSS.supports('selector(:active-view-transition)');
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) =>
        a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left,
      );
      const pageIsTransitioning = canDetectPageTransition && document.documentElement.matches(':active-view-transition');
      let animationIndex = 0;

      for (const { target } of visible) {
        observer.unobserve(target);
        if (!(target instanceof HTMLElement)) continue;

        if (!motion.matches || pageIsTransitioning || target.contains(document.activeElement)) {
          target.dataset.revealState = 'visible';
          continue;
        }

        target.style.setProperty('--reveal-delay', `${Math.min(animationIndex, 3) * 45}ms`);
        target.dataset.revealState = 'animated';
        animationIndex += 1;
      }
    }, { rootMargin: '0px 0px -24px 0px' });

    container.querySelectorAll('[data-reveal]:not([data-reveal-state])').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [root, pathname, contentReady]);
}
