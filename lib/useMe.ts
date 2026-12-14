"use client";

import { useEffect, useState } from "react";
import type { Me } from "./types";

// One request per page load, shared by every component that needs the signed-in person.
let cached: Promise<Me> | null = null;

function load(): Promise<Me> {
  cached ??= fetch("/api/me", { credentials: "same-origin", headers: { accept: "application/json" } })
    .then((r) => (r.ok ? (r.json() as Promise<Me>) : { signedIn: false }))
    .catch(() => ({ signedIn: false }));
  return cached;
}

/** The signed-in person, or null while loading. Pages are cached and public, so this runs after load. */
export function useMe(): Me | null {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let live = true;
    load().then((m) => live && setMe(m));
    return () => {
      live = false;
    };
  }, []);
  return me;
}
