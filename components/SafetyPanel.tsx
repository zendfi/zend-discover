import { formatDate } from "@/lib/format";
import type { Safety } from "@/lib/types";

/**
 * "What this app can do". Every line is written by Zend on the server from the app's manifest
 * (`src/app_store_copy.rs`); this only draws them. Nothing here comes from the developer.
 */
export function SafetyPanel({ safety }: { safety: Safety }) {
  const nothingMoves = safety.money.includes("can't move your money");
  return (
    <section className="panel" aria-labelledby="safety-h">
      <h2 id="safety-h">What this app can do</h2>
      <p className="review">
        {safety.review.label}
        {safety.review.date ? <span className="muted"> · {formatDate(safety.review.date)}</span> : null}
      </p>
      <ul>
        <li className={nothingMoves ? "ok" : undefined}>{safety.money}</li>
        {safety.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
        {safety.results && <li>{safety.results}</li>}
        {safety.bot && <li>{safety.bot}</li>}
      </ul>
    </section>
  );
}
