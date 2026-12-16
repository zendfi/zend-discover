import { FaceStack, Glyph, Seal } from "./Art";

const ROWS = [
  { kind: "party", name: "Owambe Rooms", tag: "Spend it before the music stops", people: "3 of your people use this" },
  { kind: "code", name: "Accident", tag: "Guess your friend's secret code", people: "2 of your people use this" },
  { kind: "calendar", name: "Plan night", tag: "Pick a day everyone can do", people: "New" },
] as const;

/**
 * The hero picture: a phone showing Discover, with two things floating beside it. It is a drawing
 * of the idea (a big featured card, then the apps your people use), so it is hidden from screen
 * readers, and the hero's own text says the same in words.
 */
export function PhoneScene() {
  return (
    <div className="ld-scene" aria-hidden="true">
      <div className="ld-phone">
        <div className="ld-phone-screen">
          <div className="ld-ph-bar">
            <span>9:41</span>
            <span className="ld-ph-island" />
            <span>●●●</span>
          </div>
          <p className="ld-ph-title">Discover</p>
          <p className="ld-ph-search">Search apps</p>

          <div className="ld-ph-hero">
            <span className="ld-ph-eyebrow">FEATURED</span>
            <span className="ld-coin">
              <span className="ld-coin-face" />
            </span>
            <div className="ld-ph-hero-text">
              <strong>Coin Flip</strong>
              <span>Flip with a friend in your chat</span>
            </div>
            <span className="ld-ph-get ld-ph-get-light">Get</span>
          </div>

          <p className="ld-ph-h">Your people use these</p>
          {ROWS.map((r) => (
            <div className="ld-ph-row" key={r.name}>
              <Glyph kind={r.kind} size={46} />
              <div>
                <strong>{r.name}</strong>
                <span>{r.tag}</span>
                <em>{r.people}</em>
              </div>
              <span className="ld-ph-get">Get</span>
            </div>
          ))}
        </div>
      </div>

      <div className="ld-float ld-float-people">
        <FaceStack n={3} size={30} />
        <span>
          <strong>3 of your people</strong>
          <small>are on Coin Flip</small>
        </span>
      </div>

      <div className="ld-float ld-float-seal">
        <Seal size={40} />
        <span>
          <strong>Checked by Zend</strong>
          <small>before it was listed</small>
        </span>
      </div>
    </div>
  );
}
