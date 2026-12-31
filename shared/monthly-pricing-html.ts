import { REGULAR_MONTHLY, REGULAR_ANNUAL, ANNUAL_PRICES, type MonthlyPlan } from "./monthly-pricing";

export function monthlyPriceHtml(plan: MonthlyPlan): string {
  return `<span class="mysentry-sale-price">$${REGULAR_MONTHLY[plan]}</span>`;
}

export function annualPriceHtml(plan: MonthlyPlan): string {
  return `<span class="mysentry-annual-price" data-pricing-cycle="yearly"><del class="mysentry-regular-price mysentry-annual-regular" aria-label="Twelve months billed monthly">$${REGULAR_ANNUAL[plan]}</del> <span class="mysentry-sale-price mysentry-annual-sale">$${ANNUAL_PRICES[plan]}</span></span>`;
}

/** Current marketing display only. No monthly promotion or expiry applies. */
export function currentPlanPriceHtml(plan: MonthlyPlan): string {
  const name = plan === "family" ? "Family" : "Individual";
  return `${name} ${monthlyPriceHtml(plan)}/month. Yearly <span class="mysentry-annual-price" data-pricing-cycle="yearly"><span class="mysentry-sale-price mysentry-annual-sale">$${ANNUAL_PRICES[plan]}</span>, save 20% with annual billing</span>.`;
}

export function monthlyPricingSummaryHtml({ includeMonitoring = true }: { includeMonitoring?: boolean } = {}): string {
  return `<section aria-label="Current plans"><div class="mysentry-pricing-offer" aria-label="Monthly and yearly plans"><p><span>${currentPlanPriceHtml("individual").replace("Individual ", "<b>Individual</b> ")}</span></p><p><span>${currentPlanPriceHtml("family").replace("Family ", "<b>Family</b> ")}</span></p></div><p>You plus up to 5 loved ones, 6 people total on the Family plan.${includeMonitoring ? " 24/7 professional monitoring included in all paid plans." : ""}</p><p>Ring $4.99/month per device is a separate Ring offer.</p></section>`;
}

/** Preserve existing price markup, including nested spans, without skipping other prices. */
function protectRenderedPriceSpans(html: string): { html: string; restore: (value: string) => string } {
  const ranges: Array<{ start: number; end: number; markup: string }> = [];
  let start: number | undefined;
  let depth = 0;
  for (const match of Array.from(html.matchAll(/<\/?span\b[^>]*>/gi))) {
    const tag = match[0];
    if (/^<\/span/i.test(tag)) {
      if (start === undefined) continue;
      depth--;
      if (depth === 0) {
        const end = match.index! + tag.length;
        ranges.push({ start, end, markup: html.slice(start, end) });
        start = undefined;
      }
    } else if (start !== undefined) {
      depth++;
    } else if (/\bclass=["'][^"']*\bmysentry-(?:annual-price|monthly-price|sale-price|current-price)\b/i.test(tag)) {
      start = match.index!;
      depth = 1;
    }
  }
  let protectedHtml = html;
  for (let index = ranges.length - 1; index >= 0; index--) {
    const range = ranges[index];
    protectedHtml = protectedHtml.slice(0, range.start) + `<!--mysentry-rendered-price-${index}-->` + protectedHtml.slice(range.end);
  }
  return {
    html: protectedHtml,
    restore: value => value.replace(/<!--mysentry-rendered-price-(\d+)-->/g, (_, index: string) => ranges[Number(index)].markup),
  };
}

/** Presentation only: never writes a stored article. Callers exclude the exact historical Ring announcement. */
export function withCurrentMonthlyArticlePrices(html: string): string {
  return html.replace(/<(p|li)\b[^>]*>[\s\S]*?<\/\1>/gi, block => {
    if (!/\b(?:Individual|Family)\b/i.test(block)) return block;
    const protectedPrices = protectRenderedPriceSpans(block);
    let next = protectedPrices.html;
    next = next.replace(/\$(15|30)(?:\.00)?(?=(?:\s|<\/(?:strong|b|span)>)*\/\s*(?:month|mo)\b)/gi,
      (_, amount: string) => monthlyPriceHtml(amount === "15" ? "individual" : "family"));
    // A closing del is excluded, so existing comparison prices are never reprocessed.
    next = next.replace(/\$(144|288)(?:\.00)?(?=(?:\s|<\/(?:strong|b|span)>)*(?:\/\s*(?:year|yr)\b|\s+(?:per\s+year|annually)\b))/gi,
      (_, amount: string) => annualPriceHtml(amount === "144" ? "individual" : "family"));
    return protectedPrices.restore(next);
  });
}
