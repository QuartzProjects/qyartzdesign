import { TextPage } from "@/components/TextPage";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Accessibility statement",
  description: `How the ${site.name} website is built to be usable by everyone, the standard it aims for, and how to tell us about a problem.`,
  path: "/accessibility",
});

/*
 * TODO(client): a draft. Everything listed under "What we've done" is checked by the site's
 * automated tests (tests/e2e: a11y, tap-targets, layout, motion). Review it, and keep the
 * date current when it is revised.
 */
export default function AccessibilityPage() {
  return (
    <TextPage
      path="/accessibility"
      name="Accessibility"
      eyebrow="Accessibility"
      title={
        <>
          A website for <em>everyone</em>.
        </>
      }
      lede="We want everyone to be able to see our work and get in touch, however they use the web."
      updated="December 2026"
    >
      <h2>The standard we aim for</h2>
      <p>
        This website aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA, the standard
        most widely used to judge whether a website is accessible.
      </p>

      <h2>What we&apos;ve done</h2>
      <ul>
        <li>Everything can be used with a keyboard alone, with a clear outline showing where you are.</li>
        <li>
          Pages are built with proper headings, landmarks and labels, so screen readers can describe them, and
          every photograph and visualisation has a text description.
        </li>
        <li>Text can be enlarged to twice its size, and pages reflow to fit a screen 320 pixels wide.</li>
        <li>Text and controls meet the AA contrast ratios against their backgrounds.</li>
        <li>Buttons and links are large enough to tap: at least 44 by 44 pixels.</li>
        <li>If your device asks for less motion, the site&apos;s animations are switched off.</li>
        <li>The enquiry form explains any mistake in words, next to the field, and keeps what you&apos;ve typed.</li>
        <li>Every page is checked with automated accessibility tests each time the site changes.</li>
      </ul>

      <h2>Known limitations</h2>
      <p>
        We&apos;re not aware of any parts of the site that fall short of the standard. Automated tests can&apos;t
        catch everything, though, so if something gets in your way, please tell us.
      </p>

      <h2>Tell us about a problem</h2>
      <p>
        If you find something hard to use, or need information in a different format, email{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a> or call <a href={site.phone.href}>{site.phone.display}</a>
        . We&apos;ll reply {site.replyPromise}.
      </p>
    </TextPage>
  );
}
