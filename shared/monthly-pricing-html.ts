import { REGULAR_MONTHLY, PROMOTIONAL_MONTHLY, MONTHLY_OFFER_DISPLAY_LABEL, REGULAR_ANNUAL, ANNUAL_PRICES, type MonthlyPlan } from "./monthly-pricing";

export function monthlyPriceHtml(plan: MonthlyPlan): string {
  return `<del class="mysentry-regular-price">$${REGULAR_MONTHLY[plan]}</del> <span class="mysentry-sale-price">$${PROMOTIONAL_MONTHLY[plan]}</span>`;
}

export function annualPriceHtml(plan: MonthlyPlan): string {
  return `<span class="mysentry-annual-price" data-pricing-cycle="yearly"><del class="mysentry-regular-price mysentry-annual-regular">$${REGULAR_ANNUAL[plan]}</del> <span class="mysentry-sale-price mysentry-annual-sale">$${ANNUAL_PRICES[plan]}</span></span>`;
}

/** Current marketing display only; keep the historical article transformers below unchanged. */
export function currentPlanPriceHtml(plan: MonthlyPlan): string {
  const name = plan === "family" ? "Family" : "Individual";
  return `${name} <span class="mysentry-sale-price">$${PROMOTIONAL_MONTHLY[plan]}</span>/month until December 31 (regular <del class="mysentry-regular-price">$${REGULAR_MONTHLY[plan]}</del>). Yearly <span class="mysentry-annual-price" data-pricing-cycle="yearly"><span class="mysentry-sale-price mysentry-annual-sale">$${ANNUAL_PRICES[plan]}</span> (regular <del class="mysentry-regular-price mysentry-annual-regular">$${REGULAR_ANNUAL[plan]}</del>)</span>.`;
}

export function monthlyPricingSummaryHtml({ includeMonitoring = true }: { includeMonitoring?: boolean } = {}): string {
  return `<section aria-label="Current plan offers"><div class="mysentry-pricing-offer" aria-label="Monthly and yearly plan offers"><p><span>${currentPlanPriceHtml("individual").replace("Individual ", "<b>Individual</b> ")}</span></p><p><span>${currentPlanPriceHtml("family").replace("Family ", "<b>Family</b> ")}</span></p></div><p>You plus up to 5 loved ones, 6 people total on the Family plan.${includeMonitoring ? " 24/7 professional monitoring included in all paid plans." : ""}</p><p>Ring $4.99/month per device is a separate Ring offer.</p></section>`;
}

/** Presentation only: never writes a stored article. Callers must exclude the exact historical Ring announcement. */
export function withCurrentMonthlyArticlePrices(html: string): string {
  return html.replace(/<(p|li)\b[^>]*>[\s\S]*?<\/\1>/gi, block => {
    if (!/\b(?:Individual|Family)\b/i.test(block)) return block;
    let monthlyChanged = false;
    let next = block;
    if (!block.includes("mysentry-regular-price")) {
      next = next.replace(/\$(15|30)(?:\.00)?(?=(?:\s|<\/(?:strong|b|span)>)*\/\s*(?:month|mo)\b)/gi, (_, amount: string) => {
        monthlyChanged = true;
        return monthlyPriceHtml(amount === "15" ? "individual" : "family");
      });
    }
    // A closing del is deliberately excluded, so originals already crossed out are never reprocessed.
    next = next.replace(/\$(144|288)(?:\.00)?(?=(?:\s|<\/(?:strong|b|span)>)*(?:\/\s*(?:year|yr)\b|\s+(?:per\s+year|annually)\b))/gi,
      (_, amount: string) => annualPriceHtml(amount === "144" ? "individual" : "family"));
    return monthlyChanged ? next.replace(/<\/(p|li)>$/i, ` <span class="mysentry-offer-label">${MONTHLY_OFFER_DISPLAY_LABEL}</span></$1>`) : next;
  });
}
