import { testimonials } from "@/lib/content";
import type { ServiceKey } from "@/lib/services";

/**
 * A client's words, on the raised colour. Renders nothing until a testimonial is added to
 * content.ts (none are invented). With `service`, only one tagged for that service shows.
 */
export function TestimonialSlot({ service }: { service?: ServiceKey }) {
  const testimonial = service ? testimonials.find((t) => t.serviceKeys.includes(service)) : testimonials[0];
  if (!testimonial) return null;
  return (
    <section className="testimonial section section--raised" aria-label="What a client said">
      <figure className="testimonial__figure wrap">
        <blockquote className="statement testimonial__quote">
          <p>&ldquo;{testimonial.quote}&rdquo;</p>
        </blockquote>
        <figcaption className="meta testimonial__by">
          {testimonial.name}
          {testimonial.project && <span className="testimonial__project">{testimonial.project}</span>}
        </figcaption>
      </figure>
    </section>
  );
}
