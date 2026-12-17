import Link from "next/link";

import { Emphasis } from "@/components/Emphasis";
import { consultationSteps } from "@/lib/content";
import { consultation, site } from "@/lib/site";

/**
 * The band at the foot of most pages: what happens after you get in touch, in three
 * steps, and the ways to start. `heading` may mark a word for emphasis with *asterisks*.
 */
export function ConsultationBand({
  heading = "Let's design something *remarkable*.",
  action = consultation.label,
  href = consultation.href,
}: {
  heading?: string;
  action?: string;
  href?: string;
}) {
  return (
    <section className="consult-band" aria-labelledby="consult-heading">
      <div className="consult-band__inner wrap">
        <div className="consult-band__head">
          <p className="eyebrow">Start a project</p>
          <h2 id="consult-heading" className="section-heading">
            <Emphasis text={heading} />
          </h2>
          <p className="consult-band__text">
            We work across {site.area}, and with clients further afield through 3D.
          </p>
          <div className="consult-band__actions">
            <Link className="button button--solid" href={href}>
              {action} <span className="button__arrow" aria-hidden="true">→</span>
            </Link>
            <a className="button button--outline" href={site.phone.href}>
              Call {site.phone.display}
            </a>
          </div>
          <a className="text-link consult-band__email" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>

        <ol className="consult-band__steps" aria-label="What happens next">
          {consultationSteps.map((step) => (
            <li key={step.numeral} className="consult-band__step">
              <span className="numeral" aria-hidden="true">
                {step.numeral}
              </span>
              <h3 className="consult-band__step-title">{step.title}</h3>
              <p className="consult-band__step-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
