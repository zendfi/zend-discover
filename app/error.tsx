"use client";

import { State } from "@/components/State";

/**
 * Shown when Zend's API can't be reached and this page was never cached. Pages that were loaded
 * before keep being served from cache, so most visitors never see this.
 */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <State title="Discover is taking a moment" cta={false}>
      We couldn&apos;t load this just now.{" "}
      <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
        Try again
      </button>
    </State>
  );
}
