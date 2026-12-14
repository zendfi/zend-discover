"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "@/lib/useMe";

/** Sign in, or the person's name with a menu. Renders a quiet placeholder until the check finishes. */
export function AccountControl() {
  const me = useMe();
  const path = usePathname() || "/";
  if (!me) return <span className="btn btn-sm btn-ghost" aria-hidden="true" style={{ visibility: "hidden" }}>Sign in</span>;
  if (!me.signedIn || !me.user) {
    return (
      <a className="btn btn-sm" href={`/signin?next=${encodeURIComponent(path)}`}>
        Sign in
      </a>
    );
  }
  return (
    <details className="menu">
      <summary aria-label={`Account: ${me.user.name}`}>
        {me.user.avatar ? (
          <img src={me.user.avatar} alt="" width={28} height={28} style={{ borderRadius: "50%" }} referrerPolicy="no-referrer" />
        ) : null}
        <span>{me.user.name.split(" ")[0]}</span>
      </summary>
      <div className="menu-list">
        <Link href="/me">Your apps</Link>
        <form action="/signout" method="post">
          <button type="submit" className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 4 }}>
            Sign out
          </button>
        </form>
      </div>
    </details>
  );
}
