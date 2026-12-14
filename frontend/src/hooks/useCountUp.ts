import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useCountUp — animates a number from 0 to `end` when the element enters the viewport.
 * Fires only once. Uses requestAnimationFrame + ease-out curve.
 * Guaranteed to return a valid number and never undefined/NaN.
 */
export function useCountUp(end: number = 0, duration: number = 800) {
  const safeEnd = typeof end === 'number' && !isNaN(end) ? end : 0;
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  const animate = useCallback(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out: 1 - (1 - t)^3
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(eased * safeEnd);
      setValue(isNaN(currentVal) ? 0 : currentVal);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setValue(safeEnd);
      }
    }

    requestAnimationFrame(tick);
  }, [safeEnd, duration]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [animate]);

  return { ref, value: typeof value === 'number' && !isNaN(value) ? value : 0 };
}
