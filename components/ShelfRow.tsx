"use client";

import { useRef } from "react";

/** A sideways scrolling row. Touch and trackpad scroll as usual; mouse users get Previous and Next. */
export function ShelfRow({ children, className = "row", label }: { children: React.ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <div className="shelf-wrap">
      <button type="button" className="shelf-btn" data-dir="prev" aria-label={`Previous in ${label}`} onClick={() => go(-1)}>
        ‹
      </button>
      <ul className={className} ref={ref}>
        {children}
      </ul>
      <button type="button" className="shelf-btn" data-dir="next" aria-label={`Next in ${label}`} onClick={() => go(1)}>
        ›
      </button>
    </div>
  );
}
