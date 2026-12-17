import Link from "next/link";

import { TextPage } from "@/components/TextPage";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy notice",
  description: `How ${site.name} uses the details you send through this website, who handles them, and your rights over them.`,
  path: "/privacy",
});

/*
 * TODO(client): a draft written from what the site does today (an enquiry form delivered by
 * email; no cookies, no tracking). Have it checked, and add the registered company name,
 * number and address, the ICO registration number, and how long enquiries are kept.
 * Revisit it whenever the site starts collecting anything new (analytics, uploads).
 */
export default function PrivacyPage() {
  return (
    <TextPage
      path="/privacy"
      name="Privacy"
      eyebrow="Privacy"
      title={
        <>
          Your details, <em>kept</em> to their purpose.
        </>
      }
      lede="What we collect through this website, why, who handles it for us, and your rights over it."
      updated="December 2026"
    >
      <h2>Who we are</h2>
      <p>
        This website is run by {site.name}, an interior design and build studio. For
        anything about your personal information, email <a href={`mailto:${site.email}`}>{site.email}</a> or call{" "}
        <a href={site.phone.href}>{site.phone.display}</a>.
      </p>

      <h2>What we collect</h2>
      <p>
        Only what you choose to send us. When you make an enquiry we receive your name and email address, your
        phone number if you give it, and what you tell us about your project, such as its type, location, budget
        and timing. If you email or call us, we have what you share there.
      </p>
      <p>
        To keep the enquiry form from being misused, the site briefly notes the network address a form is sent
        from, so it can turn away many sends in a row. That note is not stored with your enquiry and is gone
        within minutes.
      </p>

      <h2>How we use it</h2>
      <p>
        To reply to you, talk your project through and, if you ask us to, prepare a proposal and carry out the
        work. We don&apos;t sell your details, and we don&apos;t add you to a mailing list.
      </p>

      <h2>Who handles it for us</h2>
      <p>
        The website is hosted by Vercel, and the enquiry form&apos;s emails are delivered by Resend. They handle
        your details only to provide those services to us. Some of their systems are outside the UK; where that
        is the case, your information is protected by the safeguards UK data protection law requires.
      </p>

      <h2>How long we keep it</h2>
      <p>
        As long as we need it to answer your enquiry and, if we work together, for the length of the project and
        as long afterwards as the law requires us to keep records.
      </p>

      <h2>Cookies</h2>
      <p>This website sets no cookies and does not track you from page to page or site to site.</p>

      <h2>Your rights</h2>
      <p>
        You can ask us for a copy of the information we hold about you, and ask us to correct it, delete it or
        stop using it. Email <a href={`mailto:${site.email}`}>{site.email}</a> and we&apos;ll reply{" "}
        {site.replyPromise}. If you&apos;re unhappy with how we&apos;ve handled your information, you can
        complain to the Information Commissioner&apos;s Office at{" "}
        <a href="https://ico.org.uk/make-a-complaint/" rel="noopener noreferrer">
          ico.org.uk
        </a>
        .
      </p>
      <p>
        See also our <Link href="/accessibility">accessibility statement</Link>.
      </p>
    </TextPage>
  );
}
