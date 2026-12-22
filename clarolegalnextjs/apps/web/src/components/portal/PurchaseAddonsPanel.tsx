import { claroPricingUrl } from "@/lib/pricingUrl";
import type { PurchaseAddonsCopy } from "@/modules/m4-locale/copy/purchaseAddons";

export function PurchaseAddonsPanel({ copy }: { copy: PurchaseAddonsCopy }) {
  const pricingUrl = claroPricingUrl();

  return (
    <section className="purchase-addons">
      <p className="purchase-addons__eyebrow">{copy.eyebrow}</p>
      <div className="purchase-addons__head">
        <h2 className="purchase-addons__title">{copy.sectionTitle}</h2>
        <span className="purchase-addons__badge">{copy.optionalBadge}</span>
      </div>
      <p className="purchase-addons__lead">{copy.lead}</p>

      <ul className="purchase-addons__grid">
        {copy.addons.map((addon) => (
          <li key={addon.title}>
            <a
              className="purchase-addons__card"
              href={pricingUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${addon.title}, ${addon.price}`}
            >
              <p className="purchase-addons__card-title">{addon.title}</p>
              <p className="purchase-addons__card-detail">{addon.detail}</p>
              <p className="purchase-addons__card-price">{addon.price}</p>
            </a>
          </li>
        ))}
      </ul>

      <p className="purchase-addons__footnote">{copy.footnote}</p>
      <div className="purchase-addons__actions">
        <a className="btn btn--primary" href={pricingUrl} target="_blank" rel="noopener noreferrer">
          {copy.cta}
        </a>
      </div>
    </section>
  );
}