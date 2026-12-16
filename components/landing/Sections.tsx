import Link from "next/link";
import { AppTile } from "@/components/AppTile";
import { site } from "@/lib/site";
import type { Card } from "@/lib/types";
import { Glyph } from "./Art";
import { LitWords } from "./LitWords";
import { Reveal } from "./Reveal";

const DOING = ["Flip a coin", "Guess the code", "Join an owambe", "Beat your friend", "Take a turn", "Play it again"];

/** Two crossing bands of what you'll find, like zend-site's ribbons. */
export function Ribbons() {
  const items = ["Games", "With friends", "Events", "Community", "Tools"];
  const track = (list: string[], reverse = false) => (
    <div className={reverse ? "ld-track ld-track-reverse" : "ld-track"}>
      {[...list, ...list].map((t, i) => (
        <span className="ld-band-item" key={i}>
          {t}
          <span className="ld-star">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <section className="ld-ribbons" aria-label="What you will find">
      <p className="sr-only">
        On Discover: {items.join(", ")}. Things to do: {DOING.join(", ")}.
      </p>
      <div className="ld-band ld-band-green" aria-hidden="true">
        {track(items)}
      </div>
      <div className="ld-band ld-band-ink" aria-hidden="true">
        {track(DOING, true)}
      </div>
    </section>
  );
}

export function Statement() {
  return (
    <section className="ld-statement" aria-label="Why Discover">
      <div className="shell">
        <LitWords text="Most app stores are warehouses. Ten thousand shelves and nobody you know. Discover is a short street you walk with friends: a small, careful list of things worth doing together, and a sign on the door that says who's already inside." />
      </div>
    </section>
  );
}

const MOODS = [
  { key: "games", title: "Games", line: "A quick round while you wait. A long one that runs all week.", colour: "#f4b740" },
  { key: "friends", title: "With friends", line: "Things that are only fun with the group chat.", colour: "#8dbdeb" },
  { key: "events", title: "Events", line: "Plan it, invite them, show up.", colour: "#f2a08b" },
  { key: "community", title: "Community", line: "Your street, your team, your people.", colour: "#93cba0" },
  { key: "tools", title: "Tools", line: "Small helpers that do one job well.", colour: "#c9b6e8" },
] as const;

/** Five ways in. Each is a big word on its own colour, linking to that category. */
export function Moods() {
  return (
    <section className="ld-moods" aria-labelledby="moods-h">
      <div className="shell">
        <Reveal>
          <p className="ld-kicker">Pick a mood</p>
          <h2 id="moods-h" className="ld-title">
            Something for every kind of day.
          </h2>
        </Reveal>
        <ul className="ld-mood-list">
          {MOODS.map((m, i) => (
            <li key={m.key}>
              <Reveal delay={i * 60}>
                <Link href={`/c/${m.key}`} className="ld-mood" style={{ ["--c" as string]: m.colour }}>
                  <span className="ld-mood-name">{m.title}</span>
                  <span className="ld-mood-line">{m.line}</span>
                  <span className="ld-mood-go" aria-hidden="true">
                    →
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** What is on Discover right now, from the live list. Nothing shows if the list can't be read. */
export function LiveShelf({ apps, total }: { apps: Card[]; total: number }) {
  if (apps.length === 0) return null;
  return (
    <section className="ld-live" aria-labelledby="live-h">
      <div className="shell">
        <Reveal className="ld-live-head">
          <div>
            <p className="ld-kicker">On Discover now</p>
            <h2 id="live-h" className="ld-title">
              Real apps. Open one today.
            </h2>
          </div>
          <Link href="/browse" className="ld-textlink">
            See all {total > apps.length ? `${total} ` : ""}apps →
          </Link>
        </Reveal>
        <ul className="grid ld-live-grid">
          {apps.map((a) => (
            <AppTile key={a.slug} app={a} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** For people who make apps: one command, a short review, then it's in front of people who talk to each other. */
export function Builders() {
  return (
    <section className="ld-build" id="build" aria-labelledby="build-h">
      <div className="shell ld-build-grid">
        <Reveal className="ld-build-copy">
          <p className="ld-kicker ld-kicker-light">For builders</p>
          <h2 id="build-h" className="ld-title ld-title-light">
            Made something people would share?
          </h2>
          <p className="ld-lede ld-lede-light">
            List it on Discover and it reaches people who already talk to each other. You send it with one
            command, we look it over, and it shows up with your icon, screenshots and a page of its own.
          </p>
          <div className="ld-build-actions">
            <a href={`${site.docsUrl}/ship/public-apps`} className="ld-pill ld-pill-light">
              Get your app listed
            </a>
            <a href={site.docsUrl} className="ld-textlink ld-textlink-light">
              Build on Zend →
            </a>
          </div>
        </Reveal>
        <Reveal className="ld-build-art" delay={120}>
          <div className="ld-term" role="img" aria-label="A terminal: zend apps deploy, then zend apps screenshots, then the app is in review.">
            <div className="ld-term-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <pre aria-hidden="true">
              <span className="ld-t-dim">$ </span>zend apps deploy zapp.json{"\n"}
              <span className="ld-t-ok">✓ </span>Deployed owambe, in review{"\n"}
              {"\n"}
              <span className="ld-t-dim">$ </span>zend apps screenshots owambe \{"\n"}
              {"    "}home.png play.png results.png{"\n"}
              <span className="ld-t-ok">✓ </span>3 screenshots uploaded{"\n"}
              {"\n"}
              <span className="ld-t-dim">$ </span>
              <span className="ld-t-caret" />
            </pre>
          </div>
          <div className="ld-build-glyphs" aria-hidden="true">
            <Glyph kind="coin" size={56} />
            <Glyph kind="party" size={56} />
            <Glyph kind="code" size={56} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="ld-final" aria-labelledby="final-h">
      <div className="shell ld-final-inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ld-final-mark" src="/zend-mark.png" alt="" width={72} height={72} />
        <Reveal as="h2" className="ld-final-title">
          <span id="final-h">Go find your next favourite thing.</span>
        </Reveal>
        <Reveal as="p" className="ld-final-lede" delay={80}>
          Pick an app, send it to a friend, see who else is in.
        </Reveal>
        <Reveal className="ld-final-actions" delay={140}>
          <Link href="/browse" className="ld-pill ld-pill-light">
            Browse apps
          </Link>
          <a href={site.appUrl} className="ld-pill ld-pill-ghost">
            Open Zend
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="ld-footer">
      <div className="shell ld-footer-row">
        <p>© {new Date().getFullYear()} Zend. Every app here is checked by Zend before it&rsquo;s listed.</p>
        <nav aria-label="Footer">
          <Link href="/browse">Browse</Link>
          <Link href="/safety">Safety</Link>
          <a href={`${site.docsUrl}/ship/public-apps`}>Get your app listed</a>
          <a href={site.marketingUrl}>Zend</a>
          <a href={`${site.marketingUrl}/privacy`}>Privacy</a>
          <a href={`${site.marketingUrl}/terms`}>Terms</a>
        </nav>
      </div>
    </footer>
  );
}
