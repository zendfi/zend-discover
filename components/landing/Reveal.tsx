"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Fades its content up once it scrolls into view. Without JavaScript, or for anything already on
 * screen when the page loads, the content is simply there: it is only hidden after the page has
 * hydrated and only if it is below the fold.
 */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  className,
  children,
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.88) return;
    el.dataset.pre = "";
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.dataset.shown = "";
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={className} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}
