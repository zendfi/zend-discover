"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** The landing page's header: the same as zend-site's (mark and name, a few links, one pill) so the two feel like one place. */
export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={scrolled ? "ld-header ld-header-scrolled" : "ld-header"}>
      <div className="shell ld-header-row">
        <a href="#top" className="ld-brand" aria-label="Zend Discover, back to top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/zend-mark.png" alt="" width={28} height={28} />
          <span>
            Zend <span className="ld-brand-soft">Discover</span>
          </span>
        </a>
        <nav className="ld-nav" aria-label="Main">
          <a href="#checked" className="ld-link">
            How it&rsquo;s checked
          </a>
          <a href="#build" className="ld-link">
            For builders
          </a>
          <Link href="/browse" className="ld-pill ld-pill-ink ld-pill-sm">
            Browse apps
          </Link>
        </nav>
      </div>
    </header>
  );
}
