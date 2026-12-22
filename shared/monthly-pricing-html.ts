import { REGULAR_MONTHLY, PROMOTIONAL_MONTHLY, MONTHLY_OFFER_LABEL, ANNUAL_PRICES } from "./monthly-pricing";

export function monthlyPriceHtml(plan: keyof typeof REGULAR_MONTHLY): string {
  return `<del class="mysentry-regular-price">$${REGULAR_MONTHLY[plan]}</del> <span class="mysentry-sale-price">$${PROMOTIONAL_MONTHLY[plan]}</span>`;
}

export function monthlyPricingSummaryHtml(): string {
  return `<section aria-label="Current monthly offer"><p class="mysentry-offer-label">${MONTHLY_OFFER_LABEL}</p><p>Individual ${monthlyPriceHtml("individual")}/month or $${ANNUAL_PRICES.individual}/year. Family ${monthlyPriceHtml("family")}/month or $${ANNUAL_PRICES.family}/year for you plus up to 5 loved ones, 6 people total. 24/7 professional monitoring included in all paid plans.</p><p>Ring $4.99/month per device is a separate Ring offer.</p></section>`;
}

/** Presentation only: never writes a stored article. Callers must exclude the exact historical Ring announcement. */
export function withCurrentMonthlyArticlePrices(html: string): string {
  return html.replace(/<(p|li)\b[^>]*>[\s\S]*?<\/\1>/gi, block => {
    if (!/\b(?:Individual|Family)\b/i.test(block) || block.includes("mysentry-regular-price")) return block;
    let changed = false;
    const next = block.replace(/\$(15|30)(?:\.00)?(?=(?:\s|<\/(?:strong|b|span)>)*\/\s*(?:month|mo)\b)/gi, (_, amount: string) => {
      changed = true;
      return monthlyPriceHtml(amount === "15" ? "individual" : "family");
    });
    return changed ? next.replace(/<\/(p|li)>$/i, ` <span class="mysentry-offer-label">${MONTHLY_OFFER_LABEL}</span></$1>`) : block;
  });
}
