import Link from "next/link";
import type { NavItem } from "@/lib/types";
import { AccountControl } from "./AccountControl";
import { SearchBox } from "./SearchBox";

/** Same on every page: the name, search, a Categories menu and the account control. */
export function Header({ nav }: { nav: NavItem[] }) {
  return (
    <header className="header">
      <div className="shell header-in">
        <Link href="/" className="brand" aria-label="Zend Discover, home">
          Zend <span>Discover</span>
        </Link>
        <SearchBox />
        <div className="header-actions">
          {nav.length > 0 && (
            <details className="menu">
              <summary>Categories</summary>
              <div className="menu-list">
                {nav.map((c) => (
                  <Link key={c.key} href={`/c/${c.key}`}>
                    {c.title}
                    <small>{c.count}</small>
                  </Link>
                ))}
              </div>
            </details>
          )}
          <AccountControl />
        </div>
      </div>
    </header>
  );
}
