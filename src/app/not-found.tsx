import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found wrap" aria-labelledby="nf-heading">
      <span className="eyebrow">Page not found</span>
      <h1 id="nf-heading" className="page-title">
        This room hasn&apos;t been <em>designed</em> yet.
      </h1>
      <p className="page-lede">The page you were looking for has moved, or never existed.</p>
      <Link className="button button--outline" href="/">
        Back to the homepage
      </Link>
    </section>
  );
}
