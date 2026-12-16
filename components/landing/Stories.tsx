import { FaceStack, Glyph, Seal, Tick } from "./Art";
import { Reveal } from "./Reveal";

/**
 * Three short stories, each a sentence and a drawn object, in the way the App Store's Today tab
 * tells one idea at a time. The wording in the second one is Zend's own panel wording, word for word.
 */
export function Stories() {
  return (
    <section className="ld-stories" aria-label="What makes Discover different">
      <div className="shell">
        {/* 1. People */}
        <article className="ld-story">
          <Reveal className="ld-story-copy">
            <p className="ld-kicker">Your people</p>
            <h2 className="ld-title">Start with what your people already use.</h2>
            <p className="ld-lede">
              Open Discover and the first shelf is the apps your friends are in. You see how many of them use
              each one. Never who.
            </p>
          </Reveal>
          <Reveal className="ld-story-art" delay={120}>
            <div className="ld-paper ld-paper-people" aria-hidden="true">
              <p className="ld-paper-h">Your people use these</p>
              {[
                { kind: "coin", name: "Coin Flip", n: 3 },
                { kind: "code", name: "Accident", n: 2 },
                { kind: "party", name: "Owambe Rooms", n: 1 },
              ].map((r) => (
                <div className="ld-paper-row" key={r.name}>
                  <Glyph kind={r.kind as "coin" | "code" | "party"} size={44} />
                  <div>
                    <strong>{r.name}</strong>
                    <span>{r.n} of your people</span>
                  </div>
                  <FaceStack n={r.n} size={26} />
                </div>
              ))}
            </div>
            <p className="sr-only">
              An example: three apps, with the number of your people on each.
            </p>
          </Reveal>
        </article>

        {/* 2. Checked */}
        <article className="ld-story ld-story-flip" id="checked">
          <Reveal className="ld-story-copy">
            <p className="ld-kicker">Checked</p>
            <h2 className="ld-title">A person at Zend looks at every app first.</h2>
            <p className="ld-lede">
              We make sure it belongs to who says it does, that it opens, and that it does what it says. Then
              Zend writes a plain panel on its page about what it can do with your account. The developer
              doesn&rsquo;t get to write it.
            </p>
            <p className="ld-lede">
              Anything that involves money is shown by Zend itself, and you confirm it there.
            </p>
          </Reveal>
          <Reveal className="ld-story-art" delay={120}>
            <div className="ld-paper ld-paper-safety" aria-hidden="true">
              <div className="ld-paper-seal">
                <Seal size={40} />
                <div>
                  <strong>Checked by Zend</strong>
                  <span>What this app can do</span>
                </div>
              </div>
              <ul>
                <li>
                  <Tick />
                  This app can&rsquo;t move your money.
                </li>
                <li>
                  <span className="ld-dot" />
                  Can post to your feed and chats, only when you do something in the app. You can turn this off.
                </li>
                <li>
                  <span className="ld-dot" />
                  Checked afterwards so nobody can cheat
                </li>
              </ul>
            </div>
            <p className="sr-only">
              An example of the panel on an app&rsquo;s page: it can&rsquo;t move your money, it posts only when
              you do something, and its results are checked afterwards.
            </p>
          </Reveal>
        </article>

        {/* 3. Opens in place */}
        <article className="ld-story">
          <Reveal className="ld-story-copy">
            <p className="ld-kicker">Right in the chat</p>
            <h2 className="ld-title">Nothing to install. Tap, and you&rsquo;re in.</h2>
            <p className="ld-lede">
              Apps open inside Zend, with the people you were just talking to. Send a link to an app in a chat
              and your friend lands right in it. If they&rsquo;re new to Zend, they sign in first.
            </p>
          </Reveal>
          <Reveal className="ld-story-art" delay={120}>
            <div className="ld-chat" aria-hidden="true">
              <p className="ld-bubble ld-bubble-in">who&rsquo;s paying for lunch? 😂</p>
              <p className="ld-bubble ld-bubble-out">flip for it</p>
              <div className="ld-bubble ld-bubble-card">
                <Glyph kind="coin" size={44} />
                <div>
                  <strong>Coin Flip</strong>
                  <span>Tolu invited you</span>
                </div>
                <span className="ld-open">Open</span>
              </div>
              <p className="ld-bubble ld-bubble-in">tails. you got this one 😭</p>
            </div>
            <p className="sr-only">An example: two friends chat, one sends a Coin Flip invite, and it opens in place.</p>
          </Reveal>
        </article>
      </div>
    </section>
  );
}
