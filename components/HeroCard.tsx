import Link from "next/link";
import { openUrl } from "@/lib/site";
import type { Hero } from "@/lib/types";
import { AppIcon } from "./AppIcon";

/** A Featured card: the app's first screenshot as the backdrop, or a plain green card with its icon. */
export function HeroCard({ app, first = false }: { app: Hero; first?: boolean }) {
  return (
    <li>
      <article className="hero">
        {app.preview && (
          <img className="backdrop" src={app.preview} alt="" loading={first ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" />
        )}
        <p className="hero-eyebrow">Featured</p>
        <div className="hero-in">
          <AppIcon name={app.name} url={app.icon_url} size={56} priority={first} />
          <div style={{ minWidth: 0 }}>
            <h3>
              <Link href={`/apps/${app.slug}`} className="stretch">
                {app.name}
              </Link>
            </h3>
            <p>{app.blurb ?? app.tagline}</p>
          </div>
          <a className="btn btn-light btn-sm" href={openUrl(app.slug)} aria-label={`Open ${app.name} in Zend`}>
            Open
          </a>
        </div>
      </article>
    </li>
  );
}
