"use client";

import { useState } from "react";

/** Shares the store page (it works for people who aren't signed in). Falls back to copying the link. */
export function ShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  return (
    <button type="button" className="btn btn-ghost btn-lg" onClick={share} aria-live="polite">
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
