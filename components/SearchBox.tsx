"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { Card } from "@/lib/types";
import { AppIcon } from "./AppIcon";

/**
 * The header search. Works without JavaScript as a plain GET form to /search. With it, up to 6
 * suggestions appear 150 ms after the person stops typing.
 */
export function SearchBox({ initial = "" }: { initial?: string }) {
  const [q, setQ] = useState(initial);
  const [hits, setHits] = useState<Card[]>([]);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const listId = useId();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setHits([]);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(term)}`, { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : { apps: [] }))
        .then((d: { apps: Card[] }) => {
          setHits(d.apps ?? []);
          setActive(-1);
        })
        .catch(() => {});
    }, 150);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setHits([]);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setHits([]);
    else if (e.key === "ArrowDown" && hits.length) {
      e.preventDefault();
      setActive((i) => (i + 1) % hits.length);
    } else if (e.key === "ArrowUp" && hits.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? hits.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0 && hits[active]) {
      e.preventDefault();
      router.push(`/apps/${hits[active]!.slug}`);
      setHits([]);
    }
  };

  return (
    <div className="header-search" ref={box}>
      <form className="search" action="/search" method="get" role="search">
        <label className="sr-only" htmlFor="q">
          Search apps
        </label>
        <input
          id="q" name="q" type="search" value={q} placeholder="Search apps" autoComplete="off" enterKeyHint="search"
          role="combobox" aria-expanded={hits.length > 0} aria-controls={listId} aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
        />
      </form>
      {hits.length > 0 && (
        <div className="suggest" id={listId} role="listbox">
          {hits.map((a, i) => (
            <Link key={a.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active} href={`/apps/${a.slug}`} onClick={() => setHits([])}>
              <AppIcon name={a.name} url={a.icon_url} size={36} />
              <span>
                {a.name}
                {a.tagline && <small>{a.tagline.length > 56 ? `${a.tagline.slice(0, 55)}…` : a.tagline}</small>}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
