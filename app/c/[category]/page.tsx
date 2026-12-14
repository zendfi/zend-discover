import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryList } from "@/components/CategoryList";
import { Chart } from "@/components/Chart";
import { Shelf } from "@/components/Shelf";
import { State } from "@/components/State";
import { getList } from "@/lib/api";
import { CATEGORY_TITLES, categoryTitle } from "@/lib/site";

export const revalidate = 300; // seconds. Must be a literal for Next.
export const dynamicParams = true;
export function generateStaticParams() {
  return Object.keys(CATEGORY_TITLES).map((category) => ({ category }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  if (!(category in CATEGORY_TITLES)) return { title: "Zend Discover" };
  const title = categoryTitle(category);
  return {
    title,
    description: `${title} on Zend Discover: apps to use with your people, all checked by Zend.`,
    alternates: { canonical: `/c/${category}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!(category in CATEGORY_TITLES)) notFound();
  const title = categoryTitle(category);
  const [popular, fresh] = await Promise.all([
    getList({ category, sort: "popular", limit: 24 }),
    getList({ category, sort: "new", limit: 9 }),
  ]);
  if (!popular) return <State title="This page is taking a moment">We couldn't load {title} just now. Try again in a minute.</State>;
  if (popular.total === 0) notFound();
  // Popular and New only help when there's a real choice to make.
  const rich = popular.total >= 6;
  return (
    <div className="shell">
      <header style={{ paddingTop: 36 }}>
        <p className="kicker">Discover</p>
        <h1 className="page-title">{title}</h1>
      </header>
      {rich && <Chart id="top" title={`Popular in ${title}`} apps={popular.apps.slice(0, 9)} />}
      {rich && fresh && <Shelf id="new" title={`New in ${title}`} apps={fresh.apps} />}
      <CategoryList category={category} initial={popular.apps} total={popular.total} nextCursor={popular.next_cursor} />
    </div>
  );
}
