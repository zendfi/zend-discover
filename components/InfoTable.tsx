import Link from "next/link";
import { formatDate, hostOf, safeHref } from "@/lib/format";
import type { Information } from "@/lib/types";

/** The "Information" block: who made it and where to get help. Links are checked before they're drawn. */
export function InfoTable({ info }: { info: Information }) {
  const website = safeHref(info.website);
  const support = safeHref(info.support);
  const privacy = safeHref(info.privacy);
  return (
    <section aria-labelledby="info-h" className="section">
      <div className="section-head">
        <h2 id="info-h">Information</h2>
      </div>
      <dl className="info">
        {info.developer && (
          <div>
            <dt>Developer</dt>
            <dd>
              <Link href={`/developer/${info.developer.slug}`}>{info.developer.name}</Link>
            </dd>
          </div>
        )}
        <div>
          <dt>Category</dt>
          <dd>
            <Link href={`/c/${info.category}`}>{info.category_title}</Link>
          </dd>
        </div>
        {info.listed_since && (
          <div>
            <dt>Listed</dt>
            <dd>{formatDate(info.listed_since)}</dd>
          </div>
        )}
        {info.version && (
          <div>
            <dt>Version</dt>
            <dd>{info.version}</dd>
          </div>
        )}
        {website && (
          <div>
            <dt>Website</dt>
            <dd>
              <a href={website} rel="noopener noreferrer" target="_blank">
                {hostOf(website)}
              </a>
            </dd>
          </div>
        )}
        {support && (
          <div>
            <dt>Support</dt>
            <dd>
              <a href={support} rel="noopener noreferrer">
                {support.startsWith("mailto:") ? support.slice(7) : hostOf(support)}
              </a>
            </dd>
          </div>
        )}
        {privacy && (
          <div>
            <dt>Privacy</dt>
            <dd>
              <a href={privacy} rel="noopener noreferrer" target="_blank">
                Privacy policy
              </a>
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
