import { monthlyPriceHtml, annualPriceHtml } from "./monthly-pricing-html";

/** Display only. Checkout and plan pricing remain in their existing modules. */
export function yearEndOfferHtml(): string {
  return `<div class="year-end-offer" role="note" aria-label="Year-end monthly and yearly plan offer"><span class="ye-heading"><strong>Year-end offer</strong><span class="ye-deadline"> · Monthly 33% off until December 31</span></span><span class="ye-prices"><span class="ye-plan"><strong>Family</strong> ${monthlyPriceHtml("family")}/mo · ${annualPriceHtml("family")}/yr</span><span class="ye-separator" aria-hidden="true"> | </span><span class="ye-plan"><strong>Individual</strong> ${monthlyPriceHtml("individual")}/mo · ${annualPriceHtml("individual")}/yr</span></span></div>`;
}
