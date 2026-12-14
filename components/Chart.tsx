import Link from "next/link";
import type { Card } from "@/lib/types";
import { AppIcon } from "./AppIcon";

/** The numbered "Popular this week" list, three to a column on a wide screen. */
export function Chart({ id, title, apps }: { id: string; title: string; apps: Card[] }) {
  if (apps.length === 0) return null;
  return (
    <section className="section" aria-labelledby={`${id}-h`}>
      <div className="section-head">
        <h2 id={`${id}-h`}>{title}</h2>
      </div>
      <ol className="chart">
        {apps.map((a, i) => (
          <li key={a.slug}>
            <Link href={`/apps/${a.slug}`}>
              <span className="rank" aria-hidden="true">
                {i + 1}
              </span>
              <AppIcon name={a.name} url={a.icon_url} size={56} />
              <span className="tile-body">
                <span className="tile-name">{a.name}</span>
                <span className="tile-meta" style={{ paddingTop: 0 }}>
                  {a.people_label}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
