import { site } from "@/lib/site";

/**
 * Questions and answers on the raised colour, as native <details> so they open without
 * JavaScript; the first starts open. The FAQPage schema is built by the page from the same
 * list, so the two never drift apart.
 */
export function Faq({ faqs }: { faqs: { question: string; answer: string }[] }) {
  if (!faqs.length) return null;
  return (
    <section className="faq section section--raised" aria-labelledby="faq-heading">
      <div className="faq__inner wrap">
        <div className="faq__intro">
          <p className="eyebrow">Questions</p>
          <h2 id="faq-heading" className="section-heading">
            Questions, <em>answered</em>.
          </h2>
          <p>
            Something else on your mind? Call <a href={site.phone.href}>{site.phone.display}</a> or email{" "}
            <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </div>
        <div className="faq__list">
          {faqs.map((faq, i) => (
            <details key={faq.question} className="faq__item" open={i === 0}>
              <summary className="faq__question">
                <span>{faq.question}</span>
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              <p className="faq__answer">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
