import Link from "next/link";
import { openUrl } from "@/lib/site";
import type { Card } from "@/lib/types";
import { AppIcon } from "./AppIcon";

/**
 * One app in a shelf or a grid. The whole tile opens the app's page (a stretched link on the name);
 * the Open button goes straight to Zend and sits above it. The tagline gets the tile's full width.
 */
export function AppTile({ app, button = true }: { app: Card; button?: boolean }) {
  return (
    <li className="tile">
      <div className="tile-top">
        <AppIcon name={app.name} url={app.icon_url} size={56} />
        <div className="tile-body">
          <Link href={`/apps/${app.slug}`} className="tile-name stretch">
            {app.name}
          </Link>
          <p className="tile-meta">
            <span>{app.people_label}</span>
            {app.friends_using ? <span className="mine">{app.friends_using} of your people</span> : null}
          </p>
        </div>
        {button && (
          <a className="btn btn-sm" href={openUrl(app.slug)} aria-label={`Open ${app.name} in Zend`}>
            Open
          </a>
        )}
      </div>
      {app.tagline && <p className="tile-tag">{app.tagline}</p>}
    </li>
  );
}
