import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppTile } from "@/components/AppTile";
import { State } from "@/components/State";
import { getDeveloper, isNotFound } from "@/lib/api";

export const revalidate = 300; // seconds. Must be a literal for Next.
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  try {
    return await getDeveloper(slug);
  } catch (e) {
    if (isNotFound(e)) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).slug);
  if (!d) return { title: "Zend Discover" };
  return {
    title: `Apps by ${d.developer.name}`,
    description: `Apps by ${d.developer.name} on Zend Discover.`,
    alternates: { canonical: `/developer/${d.developer.slug}` },
  };
}

export default async function DeveloperPage({ params }: Props) {
  const d = await load((await params).slug);
  if (!d) return <State title="This page is taking a moment">We couldn't load this developer just now.</State>;
  return (
    <div className="shell">
      <header style={{ paddingTop: 36 }}>
        <p className="kicker">Developer</p>
        <h1 className="page-title">{d.developer.name}</h1>
      </header>
      <ul className="grid section">
        {d.apps.map((a) => (
          <AppTile key={a.slug} app={a} />
        ))}
      </ul>
    </div>
  );
}
