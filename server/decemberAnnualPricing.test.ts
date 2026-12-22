import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AnnualPrice, OfferText, PricingOfferBanner } from "../client/src/components/MonthlyPrice";
import { REGULAR_ANNUAL, ANNUAL_PRICES } from "../shared/monthly-pricing";
import { annualPriceHtml, monthlyPricingSummaryHtml, withCurrentMonthlyArticlePrices } from "../shared/monthly-pricing-html";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
import { resolveMeta } from "./seo/resolve-meta";
import { renderSeoHtml } from "./seo/render-seo-html";
const read = (p: string) => readFileSync(p, "utf8");
const plain = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("Confirmed December 22 annual display update", () => {
  it("keeps original annual rates separate from the confirmed sale", () => {
    expect(REGULAR_ANNUAL).toEqual({ individual: 144, family: 288 });
    expect(ANNUAL_PRICES).toEqual({ individual: 120, family: 240 });
  });
  it.each([1, 2, 50, 10000])("renders annual crossed totals and equivalent rates for %i licenses", licenses => {
    for (const plan of ["individual", "family"] as const) {
      const html = renderToStaticMarkup(createElement(AnnualPrice, { plan, licenses, precision: true }));
      const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
      expect(html).toContain(money(REGULAR_ANNUAL[plan] * licenses) + "</del>");
      expect(html).toContain(money(ANNUAL_PRICES[plan] * licenses) + "</span>");
      expect(html).toContain('data-pricing-cycle="yearly"');
      expect(html).not.toContain("33%");
      expect(ANNUAL_PRICES[plan] / 12).toBe(plan === "individual" ? 10 : 20);
    }
  });
  it("renders annual annotations without a monthly discount label", () => {
    const html = renderToStaticMarkup(createElement(OfferText, { text: "Individual $120/year (regular $144/year). Family $240/year (regular $288/year)." }));
    for (const amount of [120, 144, 240, 288]) expect(html).toContain("$" + amount);
    expect(html.match(/<del/g)).toHaveLength(2);
    expect(html).not.toContain("33%");
    expect(renderToStaticMarkup(createElement(OfferText, { text: "A reference number is 144." }))).toBe("A reference number is 144.");
  });
  it("presents all four pairs prominently and explicitly limits the percentage to monthly", () => {
    const html = renderToStaticMarkup(createElement(PricingOfferBanner));
    expect(html.match(/<del/g)).toHaveLength(4);
    expect(html).toContain("Monthly: 33% off until December 31");
    expect(html).toContain('href="/pricing"');
    const home = read("client/public/mysentry-homepage-v14.html");
    const hero = home.slice(home.indexOf('<section class="hero"'), home.indexOf('</section>', home.indexOf('<section class="hero"')));
    for (const amount of [15, 10, 30, 20, 144, 120, 288, 240]) expect(hero).toContain("$" + amount);
    expect(hero).toContain("mysentry-pricing-offer");
  });
  it.each([["Family", FAMILY_V4_HTML], ["Seniors", SENIORS_V6_HTML], ["Nurses", NURSES_V15_HTML], ["How", HOW_IT_WORKS_V14_HTML]])("updates %s current annual clauses without unsupported percentages", (_, html) => {
    expect(html).toContain("mysentry-annual-regular");
    for (const amount of [144, 120, 288, 240]) expect(html).toContain("$" + amount);
    expect(html).not.toMatch(/\$(?:144|288)\s*\/(?:year|yr)\b/);
    expect(plain(html)).not.toMatch(/(?:save|off)\s*20%|20%\s*(?:off|savings)/i);
    expect(plain(html)).toContain("Monthly: 33% off until December 31");
    expect(plain(html)).not.toMatch(/\$(?:96|192)\b/);
  });
  it("updates annual clauses even where monthly prices were already rendered, idempotently", () => {
    const before = '<p>Individual <del class="mysentry-regular-price">$15</del> <span class="mysentry-sale-price">$10</span>/month or <strong>$144</strong>/year. Family $288/year. Settings and connectivity apply.</p>';
    const after = withCurrentMonthlyArticlePrices(before);
    expect(after).toContain(annualPriceHtml("individual"));
    expect(after).toContain(annualPriceHtml("family"));
    expect(after).toContain("Settings and connectivity apply.");
    expect(withCurrentMonthlyArticlePrices(after)).toBe(after);
    expect(withCurrentMonthlyArticlePrices('<p>A budget of $144/year.</p>')).toBe('<p>A budget of $144/year.</p>');
  });
  it("uses annual totals and original-yearly reductions without changing checkout", () => {
    const source = read("client/src/pages/Pricing.tsx");
    expect(source).toContain("const total = yearlyPerLicense * numLicenses");
    expect(source).toContain("const monthlyEquiv = total / 12");
    expect(source).toContain("REGULAR_ANNUAL[coverage] * numLicenses - total");
    expect(source).toContain("<AnnualPrice plan={coverage}");
    expect(source).not.toMatch(/20%|15 \* 12 \* 0\.8|30 \* 12 \* 0\.8/);
    const prior = execFileSync("git", ["show", "f05a31d:client/src/pages/Pricing.tsx"], { encoding: "utf8" });
    const handler = (s: string) => s.slice(s.indexOf("  /* CTA handler */"), s.indexOf("  /* License slider handler"));
    expect(handler(source)).toBe(handler(prior));
    expect(createHash("sha256").update(read("client/src/const.ts")).digest("hex")).toBe("36d47a957c9203d12558405d11c6077f34962dee0147ca56a398594352930a31");
  });
  it.each(["/pricing", "/females", "/use-cases/safety-app-for-women", "/integrations/ring"])("includes synchronized offers before hydration on %s", async path => {
    const meta = await resolveMeta(path, "https://mysentry.ai");
    const html = renderSeoHtml('<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>', meta);
    expect(html).toContain(monthlyPricingSummaryHtml());
    expect(html).toContain('href="https://mysentry.ai' + path + '"');
  });
  it("does not put marketing offers on privacy or account deletion initial HTML", async () => {
    for (const path of ["/privacy", "/account-deletion"]) {
      const meta = await resolveMeta(path, "https://mysentry.ai");
      const html = renderSeoHtml('<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>', meta);
      expect(html).not.toContain("mysentry-pricing-offer");
    }
  });
});
