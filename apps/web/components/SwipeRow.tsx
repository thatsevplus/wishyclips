"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A row that scrolls sideways on phones, with an arrow on the right while there
 * is more to see. Extra props go to the scrolling element.
 */
export function SwipeRow({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  const measure = () => {
    const el = ref.current;
    if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative">
      <div ref={ref} onScroll={measure} {...props}>
        {children}
      </div>
      {more && (
        <button
          type="button"
          aria-label="Show more scenes"
          onClick={() => ref.current?.scrollBy({ left: ref.current.clientWidth * 0.7, behavior: "smooth" })}
          className="absolute -right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-gold-400 text-night-950 shadow-[0_4px_20px_#000a] sm:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 animate-nudge" aria-hidden>
            <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
