"use client";

import { useMe } from "@/lib/useMe";
import { Shelf } from "./Shelf";

/** "Your people use these": only for a signed-in person with at least one app their people use. */
export function YourPeople() {
  const me = useMe();
  if (!me?.signedIn || !me.your_people?.length) return null;
  return <Shelf id="people" title="Your people use these" apps={me.your_people} />;
}
