'use client';

import * as React from 'react';

/**
 * Plays a drawing's animation once, when 40% of it is in view (EATINSTA_BUSINESS_SITE_DESIGN §8).
 *
 * The server and a browser without script render `data-motion="final"`: the finished drawing.
 * Only a browser that can tell what is in view, for a reader who has not asked for less motion,
 * is moved to "armed" (the drawing's first frame) and then to "play" when it is seen; the observer
 * is then let go, so it plays once. The attribute is set on the element directly: this component
 * never re-renders, so React has nothing to put back.
 */
export function PlayWhenVisible({
  children,
  threshold = 0.4,
  className,
}: {
  children: React.ReactNode;
  threshold?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    element.dataset.motion = 'armed';
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold)) {
          element.dataset.motion = 'play';
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div ref={ref} data-motion="final" className={className}>
      {children}
    </div>
  );
}
