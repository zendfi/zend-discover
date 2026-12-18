import type { Metadata } from "next";
import Link from "next/link";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { PhoneScene } from "@/components/landing/PhoneScene";
import { Builders, FinalCta, LandingFooter, LiveShelf, Moods, Ribbons, Statement } from "@/components/landing/Sections";
import { Stories } from "@/components/landing/Stories";
import { getHome } from "@/lib/api";
import "./landing.css";

export const revalidate = 300; // seconds. Must be a literal for Next.

const description =
  "Games, tools and little worlds that open right inside Zend, with your people. A person at Zend checks every app before it's listed.";

export const metadata: Metadata = {
  title: { absolute: "Zend Discover: apps for the group chat" },
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Zend Discover: apps for the group chat", description, url: "/", type: "website", siteName: "Zend" },
  twitter: { card: "summary_large_image", title: "Zend Discover: apps for the group chat", description },
};

/** The first page people see at discover.usezend.app. The store itself is at /browse. */
export default async function Landing() {
  // A taste of what's really listed. If Zend can't be reached, that section is skipped and the rest stands on its own.
  const home = await getHome().catch(() => null);
  const apps = home ? (home.all ?? home.popular).slice(0, 6) : [];

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <LandingHeader />
      <main id="main" className="ld-main">
        <div id="top" />
        <section className="ld-hero" aria-labelledby="hero-title">
          <div className="ld-glow" aria-hidden="true" />
          <div className="shell ld-hero-grid">
            <div className="ld-hero-copy">
              <Link href="/browse" className="ld-chip">
                <span className="ld-chip-tag">New</span>
                <span>
                  <strong>Zend Discover</strong>
                  <span className="ld-chip-long">: the apps your people already use</span> →
                </span>
              </Link>
              <h1 id="hero-title" className="ld-hero-title">
                <span className="ld-line">Apps for</span>
                {/* A real space, so screen readers and search results read "Apps for the group chat." */}
                {" "}
                <span className="ld-line ld-line-soft">
                  <span className="ld-any">
                    the group chat.
                    <svg className="ld-swoosh" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M4 18 C 70 6, 190 2, 296 12" pathLength={1} />
                    </svg>
                  </span>
                </span>
              </h1>
              <p className="ld-hero-lede">
                Games, plans and little tools that open right inside Zend, next to the people you were just
                talking to. A person at Zend checks every one before it&rsquo;s listed.
              </p>
              <div className="ld-hero-actions">
                <Link href="/browse" className="ld-pill ld-pill-ink">
                  Browse apps
                </Link>
                <a href="#checked" className="ld-textlink">
                  How it&rsquo;s checked ↓
                </a>
              </div>
              <p className="ld-hero-note">Sign in with Google to see what your people use.</p>
            </div>
            <div className="ld-hero-visual">
              <PhoneScene />
            </div>
          </div>
        </section>

        <Ribbons />
        <Statement />
        <Stories />
        <Moods />
        <LiveShelf apps={apps} total={home?.total ?? 0} />
        <Builders />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  );
}
