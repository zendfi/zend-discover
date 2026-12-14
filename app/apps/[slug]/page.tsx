import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppIcon } from "@/components/AppIcon";
import { FactsStrip } from "@/components/FactsStrip";
import { InfoTable } from "@/components/InfoTable";
import { SafetyPanel } from "@/components/SafetyPanel";
import { ScreenshotCarousel } from "@/components/ScreenshotCarousel";
import { Shelf } from "@/components/Shelf";
import { ShareButton } from "@/components/ShareButton";
import { State } from "@/components/State";
import { getApp, isNotFound } from "@/lib/api";
import { clip, formatDate, paragraphs } from "@/lib/format";
import { openUrl, site } from "@/lib/site";
import type { Detail } from "@/lib/types";

export const revalidate = 300; // seconds. Must be a literal for Next.
export const dynamicParams = true;
// Pages are made the first time they're asked for, then kept fresh in the background.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string): Promise<Detail | null> {
  try {
    return await getApp(slug);
  } catch (e) {
    if (isNotFound(e)) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const app = await load(slug);
  if (!app) return { title: "Zend Discover" };
  const description = clip(app.tagline ?? site.description, 160);
  return {
    title: app.name,
    description,
    alternates: { canonical: `/apps/${app.slug}` },
    openGraph: { title: `${app.name} · Zend Discover`, description, url: `/apps/${app.slug}`, type: "website" },
    twitter: { card: "summary_large_image", title: app.name, description },
  };
}

const LD_TYPE: Record<string, string> = {
  games: "GameApplication",
  friends: "SocialNetworkingApplication",
  events: "LifestyleApplication",
  community: "SocialNetworkingApplication",
  tools: "UtilitiesApplication",
};

/** Structured data for search engines. There is no rating on purpose: we don't have ratings. */
function jsonLd(app: Detail) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    description: app.tagline ?? undefined,
    applicationCategory: LD_TYPE[app.category] ?? "UtilitiesApplication",
    operatingSystem: "Web",
    url: `${site.url}/apps/${app.slug}`,
    image: app.icon_url ?? undefined,
    author: app.developer ? { "@type": "Organization", name: app.developer.name } : undefined,
    offers: { "@type": "Offer", price: "0", priceCurrency: "NGN" },
  }).replace(/</g, "\\u003c");
}

export default async function AppPage({ params }: Props) {
  const { slug } = await params;
  const app = await load(slug);
  if (!app) {
    return <State title="This page is taking a moment">We couldn't load this app just now. Try again in a minute.</State>;
  }
  const about = app.about ? paragraphs(app.about) : app.tagline ? [app.tagline] : [];
  // A signed-in person's "of your people" count joins the facts strip on the client.
  return (
    <div className="shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(app) }} />
      <header className="app-head">
        <AppIcon name={app.name} url={app.icon_url} size={140} priority />
        <div style={{ minWidth: 0 }}>
          <h1>{app.name}</h1>
          {app.tagline && <p className="tag">{app.tagline}</p>}
          <p className="by">
            {app.developer && <Link href={`/developer/${app.developer.slug}`}>{app.developer.name}</Link>}
            <Link className="chip" href={`/c/${app.category}`}>
              {app.information.category_title}
            </Link>
          </p>
          <div className="app-actions">
            <a className="btn btn-lg" href={openUrl(app.slug)}>
              Open in Zend
            </a>
            <ShareButton url={app.share_url} title={app.name} />
          </div>
        </div>
      </header>
      <FactsStrip slug={app.slug} facts={app.facts} />
      {app.screenshots.length > 0 && (
        <section className="section" aria-label="Screenshots">
          <ScreenshotCarousel shots={app.screenshots} appName={app.name} />
        </section>
      )}
      <div className="section two">
        <section aria-labelledby="about-h">
          <div className="section-head">
            <h2 id="about-h">About this app</h2>
          </div>
          <div className="prose">
            {about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {app.whats_new && (
            <div className="whats-new" style={{ marginTop: 28 }}>
              <h3>What&apos;s new</h3>
              <small>
                {app.whats_new.version ? `Version ${app.whats_new.version} · ` : ""}
                {formatDate(app.whats_new.date)}
              </small>
              <p>{app.whats_new.text}</p>
            </div>
          )}
        </section>
        <SafetyPanel safety={app.safety} />
      </div>
      <InfoTable info={app.information} />
      {app.developer && (
        <Shelf id="more" title={`More from ${app.developer.name}`} apps={app.more_from_developer} href={`/developer/${app.developer.slug}`} />
      )}
      <Shelf id="similar" title="You might also like" apps={app.similar} href={`/c/${app.category}`} />
    </div>
  );
}
