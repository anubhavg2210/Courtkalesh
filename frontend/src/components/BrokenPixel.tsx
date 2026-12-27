import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Irregular cluster of flickering white broken pixels pinned to the bottom-right corner of the viewport.
 * Portaled onto document.body so it stays fixed right where it is even when #root is mirrored horizontally.
 */
const PIXEL_CLUSTER = [
  { id: 0, on: true, delay: '0s', duration: '1.9s' },
  { id: 1, on: false, delay: '0s', duration: '1.9s' },
  { id: 2, on: true, delay: '0.6s', duration: '2.4s' },
  { id: 3, on: true, delay: '1.1s', duration: '1.7s' },
  { id: 4, on: true, delay: '0.3s', duration: '2.8s' },
  { id: 5, on: false, delay: '0s', duration: '1.9s' },
  { id: 6, on: false, delay: '0s', duration: '1.9s' },
  { id: 7, on: true, delay: '0.9s', duration: '2.1s' },
  { id: 8, on: true, delay: '1.5s', duration: '1.6s' },
];

export function BrokenPixel() {
  const [mirrored, setMirrored] = useState(false);

  useEffect(() => {
    const appRoot = document.getElementById('root');
    if (!appRoot) return;
    appRoot.classList.toggle('mirror-world', mirrored);
    return () => {
      appRoot.classList.remove('mirror-world');
    };
  }, [mirrored]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <button
      type="button"
      aria-label={mirrored ? 'Restore normal view' : 'Broken pixels'}
      aria-pressed={mirrored}
      onClick={() => setMirrored((prev) => !prev)}
      className="fixed bottom-8 right-2 z-[9999] flex h-5 w-5 items-center justify-center border-0 bg-transparent p-0 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/70"
    >
      <span aria-hidden="true" className="grid grid-cols-3 gap-[1px]">
        {PIXEL_CLUSTER.map((dot) => (
          <span
            key={dot.id}
            className={
              dot.on
                ? 'broken-pixel block h-[3px] w-[3px] bg-white motion-reduce:animate-none'
                : 'block h-[3px] w-[3px] bg-transparent'
            }
            style={
              dot.on
                ? { animationDelay: dot.delay, animationDuration: dot.duration }
                : undefined
            }
          />
        ))}
      </span>
    </button>,
    document.body,
  );
}
