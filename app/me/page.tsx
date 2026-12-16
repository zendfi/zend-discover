import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppTile } from "@/components/AppTile";
import { Shelf } from "@/components/Shelf";
import { State } from "@/components/State";
import { SESSION_COOKIE } from "@/lib/session";
import { site } from "@/lib/site";
import type { Me } from "@/lib/types";

// Personal, so never cached or indexed.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your apps", robots: { index: false, follow: false } };

async function load(token: string): Promise<{ me: Omit<Me, "signedIn"> | null; unreachable: boolean }> {
  try {
    const r = await fetch(`${site.api}/api/zend/v2/store/me`, {
      headers: { accept: "application/json", authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (r.status === 401) return { me: null, unreachable: false };
    if (!r.ok) return { me: null, unreachable: true };
    return { me: await r.json(), unreachable: false };
  } catch {
    return { me: null, unreachable: true };
  }
}

export default async function YourApps() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/signin?next=/me");
  const { me, unreachable } = await load(token);
  // A session that has ended, or was ended from Zend's Settings, starts a fresh sign-in.
  if (!me && !unreachable) redirect("/signin?next=/me");
  if (!me) {
    return (
      <State title="We can't reach Zend right now">Try again in a moment.</State>
    );
  }
  const mine = me.connected_apps ?? [];
  return (
    <div className="shell">
      <header style={{ paddingTop: 36 }}>
        <p className="kicker">Your Discover</p>
        <h1 className="page-title">{me.user ? `Hi, ${me.user.name.split(" ")[0]}` : "Your apps"}</h1>
        <p className="lede">The apps you use on Zend, and what the people you pay and chat with are using.</p>
      </header>
      {mine.length > 0 ? (
        <section className="section" aria-labelledby="mine-h">
          <div className="section-head">
            <h2 id="mine-h">Apps you've connected</h2>
          </div>
          <ul className="grid">
            {mine.map((a) => (
              <AppTile key={a.slug} app={a} />
            ))}
          </ul>
        </section>
      ) : (
        <section className="section">
          <p className="section-sub">You haven't connected any apps yet. Open one from Discover and it shows up here.</p>
        </section>
      )}
      <Shelf id="people" title="Your people use these" apps={me.your_people ?? []} />
      <section className="section">
        <p className="section-sub">
          You can disconnect any app, and sign out of Discover on every browser, from Settings in Zend.
        </p>
        <form action="/signout" method="post">
          <button type="submit" className="btn btn-ghost">
            Sign out
          </button>
        </form>
      </section>
    </div>
  );
}
