'use client';

import {
  Children,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const BASE_REPEATS = 5;
const SPEED_PX_PER_SECOND = 26;

function prefersReducedMotion() {
  return (
    document.documentElement.dataset.reducedMotion === 'true' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Shared horizontal discovery rail.
 *
 * The supplied items are repeated in the rendered DOM only (never in the data
 * source) so a small catalogue still forms a seamless, continuous track. Auto
 * motion is a scroll-based marquee: it wraps by exactly one rendered set, which
 * is visually identical to the next set. Native overflow keeps touch/swipe and
 * keyboard scrolling working, and motion pauses for hover, focus, touch and
 * reduced-motion preferences.
 */
export function CarouselShell({
  label,
  children,
  className,
  autoScroll = true,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  autoScroll?: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const arrowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackId = useId();
  const items = Children.toArray(children);
  const itemCount = items.length;
  const [repeatCount, setRepeatCount] = useState(BASE_REPEATS);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const sets = scroller.querySelectorAll<HTMLUListElement>('.discovery-set');
    if (sets.length < 2) return;
    const stride = sets[1].offsetLeft - sets[0].offsetLeft;
    if (stride <= 0) return;

    const needed = Math.ceil(scroller.clientWidth / stride) + 2;
    if (needed > repeatCount) {
      setRepeatCount(needed);
      return;
    }
    scroller.scrollLeft = stride;
  }, [itemCount, repeatCount]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !autoScroll) return;

    let frame = 0;
    let last: number | null = null;
    let stride = 0;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');

    const measure = () => {
      const sets = scroller.querySelectorAll<HTMLUListElement>('.discovery-set');
      stride = sets.length > 1 ? sets[1].offsetLeft - sets[0].offsetLeft : 0;
    };
    measure();

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(scroller);

    const tick = (timestamp: number) => {
      const reduced =
        document.documentElement.dataset.reducedMotion === 'true' || media.matches;
      if (stride > 0 && !pausedRef.current && !reduced) {
        if (last !== null) {
          const delta = Math.min(64, timestamp - last);
          let next = scroller.scrollLeft + (delta * SPEED_PX_PER_SECOND) / 1000;
          while (next >= stride * 2) next -= stride;
          while (next < stride) next += stride;
          scroller.scrollLeft = next;
        }
      }
      last = timestamp;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [autoScroll, repeatCount]);

  useEffect(
    () => () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
    },
    [],
  );

  const pause = () => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const resume = (delay = 0) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, delay);
  };

  const scroll = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const sets = scroller.querySelectorAll<HTMLUListElement>('.discovery-set');
    const stride = sets.length > 1 ? sets[1].offsetLeft - sets[0].offsetLeft : 0;
    pause();
    if (stride > 0) {
      if (direction === -1 && scroller.scrollLeft <= stride + 2) {
        scroller.scrollLeft += stride;
      }
      if (direction === 1 && scroller.scrollLeft >= stride * 2 - 2) {
        scroller.scrollLeft -= stride;
      }
    }
    scroller.scrollBy({
      left: direction * Math.max(240, scroller.clientWidth * 0.7),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
    arrowTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, 900);
  };

  const sets = Array.from({ length: repeatCount });

  return (
    <div
      className={`discovery-carousel ${className ?? ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="discovery-viewport">
        <div
          className="discovery-track"
          id={trackId}
          ref={scrollerRef}
          tabIndex={0}
          aria-label={`${label} carousel`}
          onMouseEnter={pause}
          onMouseLeave={() => resume()}
          onFocus={pause}
          onBlur={() => resume()}
          onTouchStart={pause}
          onTouchEnd={() => resume(2000)}
        >
          {sets.map((_, copy) => (
            <ul
              className="discovery-set"
              key={copy}
              aria-hidden={copy === 0 ? undefined : true}
              inert={copy === 0 ? undefined : true}
            >
              {items}
            </ul>
          ))}
        </div>
        <button
          type="button"
          className="discovery-arrow discovery-arrow-left"
          onClick={() => scroll(-1)}
          disabled={itemCount === 0}
          aria-label={`Scroll ${label} left`}
          aria-controls={trackId}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="discovery-arrow discovery-arrow-right"
          onClick={() => scroll(1)}
          disabled={itemCount === 0}
          aria-label={`Scroll ${label} right`}
          aria-controls={trackId}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
