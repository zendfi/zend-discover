import type { CSSProperties } from "react";

/** The app's approved icon, or its first letter on a plain tile. Sizes are fixed so nothing jumps. */
export function AppIcon({ name, url, size, priority = false }: { name: string; url: string | null; size: number; priority?: boolean }) {
  const style: CSSProperties = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  return (
    <span className="icon" style={style} aria-hidden="true">
      {url ? (
        // Plain <img>: icons are already 512 px PNGs on a CDN, so Next's image proxy adds nothing.
        <img
          src={url}
          alt=""
          width={size}
          height={size}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
        />
      ) : (
        (name.trim()[0] ?? "?").toUpperCase()
      )}
    </span>
  );
}
