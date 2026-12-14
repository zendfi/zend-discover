import type { Metadata } from "next";
import Link from "next/link";
import { AppTile } from "@/components/AppTile";
import { State } from "@/components/State";
import { getSearch } from "@/lib/api";
import { CATEGORY_TITLES } from "@/lib/site";

// Results depend on the query, so this page is made per request, and search engines skip it.
export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  if (q.length < 2 || q.length > 64) {
    return (
      <State title="Search Discover" cta={false}>
        Type at least 2 letters in the search box, or pick a category.
        <span className="cats-row">
          {Object.entries(CATEGORY_TITLES).map(([k, t]) => (
            <Link key={k} className="chip" href={`/c/${k}`}>
              {t}
            </Link>
          ))}
        </span>
      </State>
    );
  }
  const found = await getSearch(q);
  if (!found) return <State title="Search is taking a moment">Try again in a minute.</State>;
  if (found.apps.length === 0) {
    return (
      <State title={`No apps for “${q}”`} cta={false}>
        Check the spelling, or look through a category.
        <span className="cats-row">
          {Object.entries(CATEGORY_TITLES).map(([k, t]) => (
            <Link key={k} className="chip" href={`/c/${k}`}>
              {t}
            </Link>
          ))}
        </span>
      </State>
    );
  }
  return (
    <div className="shell">
      <header style={{ paddingTop: 36 }}>
        <p className="kicker">Search</p>
        <h1 className="page-title">“{q}”</h1>
        <p className="lede">{found.apps.length === 1 ? "1 app" : `${found.apps.length} apps`}</p>
      </header>
      <ul className="grid section">
        {found.apps.map((a) => (
          <AppTile key={a.slug} app={a} />
        ))}
      </ul>
    </div>
  );
}
