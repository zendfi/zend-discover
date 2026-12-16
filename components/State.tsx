import Link from "next/link";

/** Empty, error and not-found states share one shape: a sentence and a way back. */
export function State({ title, children, cta = true }: { title: string; children?: React.ReactNode; cta?: boolean }) {
  return (
    <div className="state shell">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
      {cta && (
        <Link className="btn" href="/browse">
          Back to Discover
        </Link>
      )}
    </div>
  );
}
