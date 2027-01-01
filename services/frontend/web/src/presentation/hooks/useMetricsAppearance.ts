import { useLayoutEffect } from 'react';
import type { RefObject } from 'react';
import type { GlucoseRecord } from '../../domain/glucose';

export function useMetricsAppearance(
  root: RefObject<HTMLElement | null>,
  period: number | string,
  records: GlucoseRecord[],
) {
  useLayoutEffect(() => {
    const container = root.current;
    if (!container || typeof IntersectionObserver !== 'function') return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!motion.matches) return;

    const bottomInset = window.matchMedia('(max-width: 760px)').matches ? 88 : 24;
    let disposed = false;
    const observer = new IntersectionObserver((entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting);
      if (!entering.length) return;

      entering.sort((a, b) =>
        a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left,
      );
      for (const { target } of entering) observer.unobserve(target);

      function show() {
        if (disposed) return;
        const animate = motion.matches;
        entering.forEach(({ target }, index) => {
          if (!(target instanceof HTMLElement)) return;
          if (animate) {
            target.style.setProperty('--metric-delay', `${Math.min(index, 3) * 40}ms`);
          }
          target.dataset.metricMotionState = animate ? 'animated' : 'visible';
        });
      }

      const transition = document.activeViewTransition;
      if (transition) void transition.finished.then(show, show);
      else show();
    }, { rootMargin: `0px 0px -${bottomInset}px 0px` });

    const targets = container.querySelectorAll<HTMLElement>(
      '[data-metric-motion]:not([data-metric-motion-state="animated"]):not([data-metric-motion-state="visible"])',
    );
    for (const target of targets) {
      target.dataset.metricMotionState = 'pending';
      observer.observe(target);
    }

    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [root, period, records]);
}
