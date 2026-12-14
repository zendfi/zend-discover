import Link from "next/link";
import { State } from "@/components/State";
import { CATEGORY_TITLES } from "@/lib/site";

// Used for apps, collections and developers that don't exist, aren't listed, or were suspended.
// It never says which: the page is the same either way.
export default function NotFound() {
  return (
    <State title="We couldn't find that">
      It may have been removed, or the link is wrong. Search above, or look through a category.
      <span className="cats-row">
        {Object.entries(CATEGORY_TITLES).map(([k, t]) => (
          <Link key={k} className="chip" href={`/c/${k}`}>
            {t}
          </Link>
        ))}
      </span>
    </State>
  );
}
