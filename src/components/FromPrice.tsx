/**
 * A guide price for a service. Renders nothing until `fromPrice` is set in services.ts:
 * no price is ever made up.
 */
export function FromPrice({ price }: { price?: string }) {
  if (!price) return null;
  return (
    <section className="from-price section wrap" aria-labelledby="price-heading">
      <div className="from-price__panel">
        <h2 id="price-heading" className="eyebrow">
          Guide price
        </h2>
        <p className="from-price__value">
          From <strong>{price}</strong>
        </p>
        <p className="from-price__note">Each project is priced once we know the space and the scope.</p>
      </div>
    </section>
  );
}
