/**
 * Drawn objects for the landing page: small app icons, a coin, faces. Everything is SVG or CSS, so
 * the page loads no pictures and looks the same everywhere. The icons are illustrations of the
 * kind of app on Discover, not the apps' own icons.
 */

export const PEOPLE = [
  { name: "Tolu", colour: "#f4b740" },
  { name: "Kemi", colour: "#8dbdeb" },
  { name: "Ada", colour: "#f2a08b" },
  { name: "Sam", colour: "#93cba0" },
  { name: "Ife", colour: "#c9b6e8" },
] as const;

export function Face({ i, size = 36 }: { i: number; size?: number }) {
  const p = PEOPLE[i % PEOPLE.length]!;
  return (
    <span
      className="ld-face"
      style={{ width: size, height: size, background: p.colour, fontSize: size * 0.42 }}
      aria-hidden="true"
    >
      {p.name[0]}
    </span>
  );
}

/** Overlapping faces, "n of your people". */
export function FaceStack({ n = 3, size = 30 }: { n?: number; size?: number }) {
  return (
    <span className="ld-faces" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <Face key={i} i={i} size={size} />
      ))}
    </span>
  );
}

type Glyph = "coin" | "party" | "code" | "calendar" | "wrench";

const BG: Record<Glyph, string> = {
  coin: "#f4b740",
  party: "#f2a08b",
  code: "#0f0f0e",
  calendar: "#8dbdeb",
  wrench: "#93cba0",
};

/** A small rounded-square app icon with a simple drawn glyph. */
export function Glyph({ kind, size = 52 }: { kind: Glyph; size?: number }) {
  return (
    <span className="ld-glyph" style={{ width: size, height: size, background: BG[kind], borderRadius: size * 0.23 }} aria-hidden="true">
      <svg viewBox="0 0 48 48" width={size * 0.62} height={size * 0.62} fill="none">
        {kind === "coin" && (
          <>
            <circle cx="24" cy="24" r="16" fill="#fff6d8" stroke="#0f0f0e" strokeWidth="2.5" />
            <circle cx="24" cy="24" r="10" stroke="#0f0f0e" strokeWidth="2" strokeDasharray="2 3.4" />
          </>
        )}
        {kind === "party" && (
          <>
            <path d="M10 38 L19 14 L34 29 Z" fill="#fff6ee" stroke="#0f0f0e" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M26 10c3 4 6 4 9 0M33 19c2 3 5 3 8 1" stroke="#0f0f0e" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="38" cy="9" r="2.4" fill="#0f0f0e" />
            <circle cx="41" cy="28" r="2.4" fill="#0f0f0e" />
          </>
        )}
        {kind === "code" && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={13 + i * 7.4} cy="24" r="3" fill={i === 2 ? "#ff4d1a" : "#f7f6f3"} />
            ))}
            <path d="M10 36h28" stroke="#f7f6f3" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          </>
        )}
        {kind === "calendar" && (
          <>
            <rect x="9" y="12" width="30" height="27" rx="5" fill="#f7fbff" stroke="#0f0f0e" strokeWidth="2.5" />
            <path d="M9 21h30M17 8v8M31 8v8" stroke="#0f0f0e" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="24" cy="30" r="3.2" fill="#ff4d1a" />
          </>
        )}
        {kind === "wrench" && (
          <path
            d="M33 10a8 8 0 0 0-8 10L11 34a3.5 3.5 0 0 0 5 5l14-14a8 8 0 0 0 10-8l-6 5-5-5z"
            fill="#f2fbf4"
            stroke="#0f0f0e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </span>
  );
}

/** The seal that says "Checked by Zend". */
export function Seal({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path
        d="M24 3l5 3.4 6-.6 2.4 5.5 5.5 2.4-.6 6 3.4 5-3.4 5 .6 6-5.5 2.4-2.4 5.5-6-.6-5 3.4-5-3.4-6 .6-2.4-5.5-5.5-2.4.6-6L3 25l3.4-5-.6-6 5.5-2.4L13.7 6l6 .6z"
        fill="#052f26"
      />
      <path d="M15.5 25l6 6 11-12.5" stroke="#f7f6f3" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function Tick() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className="ld-tick">
      <circle cx="10" cy="10" r="10" fill="#12a150" />
      <path d="M5.6 10.4l3 3 5.8-6.4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
