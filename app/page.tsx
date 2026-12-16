import { Chart } from "@/components/Chart";
import { HeroCard } from "@/components/HeroCard";
import { Shelf } from "@/components/Shelf";
import { ShelfRow } from "@/components/ShelfRow";
import { State } from "@/components/State";
import { YourPeople } from "@/components/YourPeople";
import { getHome } from "@/lib/api";

export const revalidate = 300; // seconds. Must be a literal for Next.

export default async function Home() {
  const home = await getHome();
  if (!home) {
    return <State title="Discover is taking a moment" cta={false}>We couldn't load the apps just now. Try again in a minute.</State>;
  }
  if (home.total === 0) {
    return <State title="New apps are on the way" cta={false}>Check back soon.</State>;
  }
  return (
    <div className="shell">
      <h1 className="sr-only">Zend Discover</h1>
      {home.featured.length > 0 && (
        <section className="section" aria-labelledby="featured-h">
          <h2 id="featured-h" className="sr-only">
            Featured apps
          </h2>
          <ShelfRow className="row hero-row" label="Featured">
            {home.featured.map((a, i) => (
              <HeroCard key={a.slug} app={a} first={i === 0} />
            ))}
          </ShelfRow>
        </section>
      )}
      <YourPeople />
      {home.all ? (
        <Shelf id="all" title="All apps" apps={home.all} />
      ) : (
        <>
          <Shelf id="new" title="New and noteworthy" apps={home.new} />
          <Chart id="popular" title="Popular this week" apps={home.popular} />
          {home.categories.map((c) => (
            <Shelf key={c.key} id={c.key} title={c.title} apps={c.apps} href={`/c/${c.key}`} />
          ))}
          {home.collections.map((c) => (
            <Shelf key={c.slug} id={`c-${c.slug}`} title={c.title} subtitle={c.subtitle} apps={c.apps} href={`/collections/${c.slug}`} />
          ))}
        </>
      )}
    </div>
  );
}
