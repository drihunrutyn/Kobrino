import {useEffect, useRef, useState} from 'react';

/**
 * Scroll-reveal «проявление вышивки» через IntersectionObserver.
 * При prefers-reduced-motion сразу возвращает visible=true.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.14) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {threshold, rootMargin: '0px 0px -30px 0px'}
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, visible]);

  return {ref, visible};
}
