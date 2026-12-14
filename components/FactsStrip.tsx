"use client";

import { useMe } from "@/lib/useMe";
import type { Fact } from "@/lib/types";

/** "3 of your people", slotted in after the usage number once we know the person is signed in. */
function PeopleFact({ slug }: { slug: string }) {
  const me = useMe();
  const n = me?.signedIn ? (me.friends?.[slug] ?? 0) : 0;
  if (n <= 0) return null;
  return (
    <div className="fact" role="listitem">
      <b>{n}</b>
      <span>of your people</span>
    </div>
  );
}

/** Up to four facts in a row. The server decides which apply; this only draws them. */
export function FactsStrip({ slug, facts }: { slug: string; facts: Fact[] }) {
  if (facts.length === 0) return null;
  return (
    <div className="facts" role="list" aria-label="About this app in numbers">
      {facts.map((f, i) => (
        <div key={f.label} style={{ display: "contents" }}>
          <div className="fact" role="listitem">
            <b>{f.value}</b>
            <span>{f.label}</span>
          </div>
          {i === 0 && <PeopleFact slug={slug} />}
        </div>
      ))}
    </div>
  );
}
