"use client";

import { useState } from "react";
import type { Card, Page } from "@/lib/types";
import { AppTile } from "./AppTile";

const SORTS = [
  { key: "popular", label: "Popular" },
  { key: "new", label: "New" },
  { key: "name", label: "A to Z" },
] as const;

/** Every app in a category, 24 at a time, with a sort control. The first page is rendered on the server. */
export function CategoryList({ category, initial, total, nextCursor }: { category: string; initial: Card[]; total: number; nextCursor: string | null }) {
  const [sort, setSort] = useState<string>("popular");
  const [apps, setApps] = useState(initial);
  const [cursor, setCursor] = useState(nextCursor);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function load(nextSort: string, from: string | null, replace: boolean) {
    setBusy(true);
    setFailed(false);
    try {
      const q = new URLSearchParams({ category, sort: nextSort, limit: "24" });
      if (from) q.set("cursor", from);
      const r = await fetch(`/api/list?${q}`);
      if (!r.ok) throw new Error(String(r.status));
      const page = (await r.json()) as Page;
      setApps((cur) => (replace ? page.apps : [...cur, ...page.apps]));
      setCursor(page.next_cursor);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="all-h" className="section">
      <div className="section-head">
        <h2 id="all-h">All apps</h2>
        <span className="muted">{total}</span>
      </div>
      <div className="sort" role="group" aria-label="Sort by">
        {SORTS.map((s) => (
          <button
            key={s.key} type="button" className="chip-btn" aria-pressed={sort === s.key} disabled={busy}
            onClick={() => {
              setSort(s.key);
              void load(s.key, null, true);
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      <ul className="grid" aria-busy={busy}>
        {apps.map((a) => (
          <AppTile key={a.slug} app={a} />
        ))}
      </ul>
      {failed && <p className="muted" role="alert">Couldn&apos;t load more. Try again.</p>}
      {cursor && (
        <p style={{ textAlign: "center", marginTop: 24 }}>
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void load(sort, cursor, false)}>
            {busy ? "Loading…" : "Show more"}
          </button>
        </p>
      )}
    </section>
  );
}
