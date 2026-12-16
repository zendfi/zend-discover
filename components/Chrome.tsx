"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * The store's header, footer and main area wrap every page except the landing page at `/`, which
 * has its own header and footer so it can be a full-width page like zend-site's.
 */
export function Chrome({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const path = usePathname();
  if (path === "/") return <>{children}</>;
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {header}
      <main id="main">{children}</main>
      {footer}
    </>
  );
}
