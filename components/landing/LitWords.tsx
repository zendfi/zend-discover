"use client";

import { useEffect, useRef, useState } from "react";

/** A paragraph that lights up word by word as it scrolls through the screen (the same effect as zend-site's Statement). */
export function LitWords({ text, className = "ld-statement-text" }: { text: string; className?: string }) {
  const words = text.split(" ");
  const ref = useRef<HTMLParagraphElement>(null);
  const [lit, setLit] = useState(words.length);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Starts lighting when the paragraph's top reaches 80% of the screen, done at 35%.
      const start = vh * 0.8;
      const end = vh * 0.35 - r.height * 0.5;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      setLit(Math.round(p * words.length));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [words.length]);
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className={i < lit ? "ld-word ld-word-lit" : "ld-word"}>
            {w}{" "}
          </span>
        ))}
      </span>
    </p>
  );
}
