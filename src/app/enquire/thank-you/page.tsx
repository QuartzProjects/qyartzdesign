import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: true },
};

export default function ThankYouPage() {
  return (
    <section className="not-found wrap" aria-labelledby="thanks-heading">
      <span className="eyebrow">Enquiry sent</span>
      <h1 id="thanks-heading" className="page-title">
        Thank <em>you</em>.
      </h1>
      <p className="page-lede">
        Your enquiry is with the studio. We&apos;ll be in touch soon to talk through your project and arrange a
        consultation.
      </p>
      <Link className="button button--outline" href="/">
        Back to the homepage
      </Link>
    </section>
  );
}
