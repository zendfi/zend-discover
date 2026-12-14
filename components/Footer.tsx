import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-in">
        <p>© {new Date().getFullYear()} Zend. Every app here is checked by Zend before it's listed.</p>
        <nav aria-label="Footer">
          <a href={`${site.docsUrl}/ship/public-apps`}>Get your app listed</a>
          <a href={site.docsUrl}>Build on Zend</a>
          <Link href="/safety">Safety</Link>
          <a href={`${site.marketingUrl}/privacy`}>Privacy</a>
          <a href={`${site.marketingUrl}/terms`}>Terms</a>
        </nav>
      </div>
    </footer>
  );
}
