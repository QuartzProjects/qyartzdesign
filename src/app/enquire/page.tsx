import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { pageMetadata } from "@/lib/metadata";
import { postalAddress, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Enquire",
  description: `Begin your project with ${site.name}. Tell us about your home, shop or workplace and we'll arrange a consultation.`,
  path: "/enquire",
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Messages for visitors whose browser posted the form without JavaScript.
const notices: Record<string, string> = {
  offline: `Our online form can't send enquiries just now. Please email us at ${site.email} or call ${site.phone.display} and we'll pick it up from there.`,
  invalid: "Some details were missing or not quite right. Please check the form and try again.",
  limited: "You've sent several enquiries in a short time. Please wait a few minutes and try again.",
  failed: `We couldn't send your enquiry just now. Please try again, or email us at ${site.email}.`,
};

export default async function EnquirePage({ searchParams }: Props) {
  const params = await searchParams;
  const type = typeof params.type === "string" ? params.type : "";
  const status = typeof params.status === "string" ? params.status : "";
  const notice = notices[status];

  return (
    <>
      <Breadcrumbs trail={[{ name: "Book a consultation", href: "/enquire" }]} />
      {/* The form is this page's call to action, so the phone bar of Call / Book stays away. */}
      <section className="page-intro wrap" aria-labelledby="enquire-heading" data-hide-action-bar="">
        <span className="eyebrow">Enquire</span>
        <h1 id="enquire-heading" className="page-title">
          Begin your <em>project</em>.
        </h1>
        <p className="page-lede">
          Tell us a little about your space and what you have in mind. We&apos;ll come back to you to arrange a
          consultation.
        </p>

        <div className="enquire-layout" style={{ textAlign: "left" }}>
          <aside className="contact-card" aria-labelledby="contact-heading">
            <h2 id="contact-heading">Prefer to talk?</h2>
            <p>Call or email the studio directly. We work across {site.area}, and with clients further afield through 3D.</p>
            <dl>
              <div>
                <dt>Telephone</dt>
                <dd>
                  <a href={site.phone.href}>{site.phone.display}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </dd>
              </div>
              <div>
                <dt>Studio</dt>
                <dd>{postalAddress() ?? site.area}</dd>
              </div>
            </dl>
          </aside>

          <div>
            {notice && (
              <div className="form-alert" role="alert" style={{ marginBottom: 28 }}>
                <p>{notice}</p>
              </div>
            )}
            <EnquiryForm defaultType={type} />
          </div>
        </div>
      </section>
    </>
  );
}
