"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Shot } from "@/lib/types";

/** Screenshots in a sideways row. Tapping one opens it large, with arrows, Escape and focus kept inside. */
export function ScreenshotCarousel({ shots, appName }: { shots: Shot[]; appName: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, []);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + shots.length) % shots.length)),
    [shots.length],
  );

  useEffect(() => {
    if (open === null) return;
    closeBtn.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        // Three controls and nothing else: keep Tab inside them.
        const els = Array.from(document.querySelectorAll<HTMLElement>(".lightbox button"));
        const first = els[0];
        const last = els[els.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close, step]);

  if (shots.length === 0) return null;
  const current = open === null ? null : shots[open];
  return (
    <>
      <ul className="shots" aria-label={`Screenshots of ${appName}`}>
        {shots.map((s, i) => (
          <li key={s.url}>
            <button
              type="button"
              className="shot"
              aria-label={`Screenshot ${i + 1} of ${shots.length}, enlarge`}
              onClick={(e) => {
                opener.current = e.currentTarget;
                setOpen(i);
              }}
            >
              <img src={s.thumb_url} width={s.width} height={s.height} alt={`${appName} screenshot ${i + 1}`} loading={i < 2 ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" />
            </button>
          </li>
        ))}
      </ul>
      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${appName} screenshot ${open! + 1} of ${shots.length}`} onClick={close}>
          <img src={current.url} width={current.width} height={current.height} alt={`${appName} screenshot ${open! + 1}`} onClick={(e) => e.stopPropagation()} referrerPolicy="no-referrer" />
          <button ref={closeBtn} type="button" className="x" aria-label="Close" onClick={close}>
            ×
          </button>
          {shots.length > 1 && (
            <>
              <button type="button" className="prev" aria-label="Previous screenshot" onClick={(e) => (e.stopPropagation(), step(-1))}>
                ‹
              </button>
              <button type="button" className="next" aria-label="Next screenshot" onClick={(e) => (e.stopPropagation(), step(1))}>
                ›
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
