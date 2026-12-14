import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppTile } from "@/components/AppTile";
import { State } from "@/components/State";
import { getCollection, isNotFound } from "@/lib/api";

export const revalidate = 300; // seconds. Must be a literal for Next.
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  try {
    return await getCollection(slug);
  } catch (e) {
    if (isNotFound(e)) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await load((await params).slug);
  if (!c) return { title: "Zend Discover" };
  return { title: c.title, description: c.subtitle ?? undefined, alternates: { canonical: `/collections/${c.slug}` } };
}

export default async function CollectionPage({ params }: Props) {
  const c = await load((await params).slug);
  if (!c) return <State title="This page is taking a moment">We couldn't load this collection just now.</State>;
  return (
    <div className="shell">
      <header style={{ paddingTop: 36 }}>
        <p className="kicker">Collection</p>
        <h1 className="page-title">{c.title}</h1>
        {c.subtitle && <p className="lede">{c.subtitle}</p>}
      </header>
      <ul className="grid section">
        {c.apps.map((a) => (
          <AppTile key={a.slug} app={a} />
        ))}
      </ul>
    </div>
  );
}
