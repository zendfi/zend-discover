import Link from "next/link";
import type { Card } from "@/lib/types";
import { AppTile } from "./AppTile";
import { ShelfRow } from "./ShelfRow";

/** A titled, sideways-scrolling row of apps, with an optional See all link. */
export function Shelf({ id, title, subtitle, href, apps }: { id: string; title: string; subtitle?: string | null; href?: string; apps: Card[] }) {
  if (apps.length === 0) return null;
  return (
    <section className="section" aria-labelledby={`${id}-h`}>
      <div className="section-head">
        <h2 id={`${id}-h`}>{title}</h2>
        {href && <Link href={href}>See all</Link>}
      </div>
      {subtitle && <p className="section-sub">{subtitle}</p>}
      <ShelfRow label={title}>
        {apps.map((a) => (
          <AppTile key={a.slug} app={a} />
        ))}
      </ShelfRow>
    </section>
  );
}
