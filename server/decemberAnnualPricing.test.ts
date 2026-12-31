import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AnnualPrice, OfferText, PricingOfferBanner } from "../client/src/components/MonthlyPrice";
import { REGULAR_MONTHLY, REGULAR_ANNUAL, ANNUAL_PRICES } from "../shared/monthly-pricing";
import { annualPriceHtml, monthlyPricingSummaryHtml, withCurrentMonthlyArticlePrices } from "../shared/monthly-pricing-html";
import { NEW_YEAR_HEADLINE, NEW_YEAR_MESSAGE, yearEndOfferHtml } from "../shared/year-end-offer";
import { APPROVED_PAGE_HTML } from "../shared/website-20261230/pages";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
import { resolveMeta } from "./seo/resolve-meta";
import { renderSeoHtml } from "./seo/render-seo-html";
const read = (p: string) => readFileSync(p, "utf8");
const plain = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const inlineText = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("Annual billing saves 20% against twelve full-price monthly payments", () => {
  it("uses $180/$360 as the annual basis and $144/$288 as the annual amount", () => {
    expect(REGULAR_ANNUAL).toEqual({ individual: 180, family: 360 });
    expect(ANNUAL_PRICES).toEqual({ individual: 144, family: 288 });
    for (const plan of ["individual", "family"] as const) {
      expect(REGULAR_ANNUAL[plan]).toBe(REGULAR_MONTHLY[plan] * 12);
      expect(ANNUAL_PRICES[plan]).toBe(REGULAR_MONTHLY[plan] * 12 * 0.8);
      expect((REGULAR_ANNUAL[plan] - ANNUAL_PRICES[plan]) / REGULAR_ANNUAL[plan]).toBe(0.2);
    }
  });
  it.each([1, 2, 50, 10000])("renders annual comparison and current totals for %i licenses", licenses => {
    for (const plan of ["individual", "family"] as const) {
      const html = renderToStaticMarkup(createElement(AnnualPrice, { plan, licenses, precision: true }));
      const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
      expect(html).toContain(money(REGULAR_ANNUAL[plan] * licenses) + "</del>");
      expect(html).toContain(money(ANNUAL_PRICES[plan] * licenses) + "</span>");
      expect(html.match(/<del\b/g)).toHaveLength(1);
      expect(html).toContain('data-pricing-cycle="yearly"');
      expect(html).not.toMatch(/33%|December/);
      expect(ANNUAL_PRICES[plan] / 12).toBe(plan === "individual" ? 12 : 24);
    }
  });
  it("normalizes explicitly annotated historical annual prices to current amounts", () => {
    const html = renderToStaticMarkup(createElement(OfferText, { text: "Individual $120/year (regular $144/year). Family $240/year (regular $288/year)." }));
    for (const amount of [144, 180, 288, 360]) expect(html).toContain("$" + amount);
    expect(html.match(/<del\b/g)).toHaveLength(2);
    expect(html).not.toMatch(/33%|December|\$(?:120|240)\b/);
    expect(renderToStaticMarkup(createElement(OfferText, { text: "A reference number is 144." }))).toBe("A reference number is 144.");
  });
  it("presents current plan copy separately from the new-year safety banner", () => {
    const html = renderToStaticMarkup(createElement(PricingOfferBanner));
    expect(inlineText(html)).toContain("Individual $15/month. Yearly $144, save 20% with annual billing.");
    expect(inlineText(html)).toContain("Family $30/month. Yearly $288, save 20% with annual billing.");
    expect(html).not.toContain("<del");
    expect(html).toContain('href="/pricing"');
    const home = read("client/public/mysentry-homepage-v14.html");
    const hero = home.slice(home.indexOf('<section class="hero"'), home.indexOf('</section>', home.indexOf('<section class="hero"')));
    expect(hero).toContain(NEW_YEAR_HEADLINE);
    expect(hero).toContain(NEW_YEAR_MESSAGE);
    expect(hero).toContain("new-year-banner");
    expect(hero).not.toMatch(/33%|December 31|\$(?:10|20|120|240)\b/);
  });
  it.each([["Family", FAMILY_V4_HTML], ["Seniors", SENIORS_V6_HTML], ["Nurses", NURSES_V15_HTML], ["How", HOW_IT_WORKS_V14_HTML]])("updates %s annual clauses and supports exactly 20% annual savings", (_, html) => {
    for (const amount of [144, 288]) expect(html).toContain("$" + amount);
    expect(plain(html)).toMatch(/save 20% with annual billing/i);
    expect(html).not.toMatch(/33%|December 31|\$(?:10|20|120|240)\b/);
    expect(html).not.toMatch(/<del\b[^>]*>\$(?:15|30)<\/del>/);
    expect(plain(html)).not.toMatch(/\$(?:96|192)\b/);
  });
  it("updates current article annual clauses idempotently without changing unrelated budgets", () => {
    const before = '<p>Individual $15/month or <strong>$144</strong>/year. Family $30/month or $288/year. Settings and connectivity apply.</p>';
    const after = withCurrentMonthlyArticlePrices(before);
    expect(after).toContain(annualPriceHtml("individual"));
    expect(after).toContain(annualPriceHtml("family"));
    expect(after).toContain("Settings and connectivity apply.");
    expect(after).not.toMatch(/33%|December 31|\$(?:120|240)\b/);
    expect(withCurrentMonthlyArticlePrices(after)).toBe(after);
    expect(withCurrentMonthlyArticlePrices('<p>A budget of $144/year.</p>')).toBe('<p>A budget of $144/year.</p>');
  });
  it("uses annual totals and full-yearly reductions without changing checkout", () => {
    const source = read("client/src/pages/Pricing.tsx");
    expect(source).toContain("const total = yearlyPerLicense * numLicenses");
    expect(source).toContain("const monthlyEquiv = total / 12");
    expect(source).toContain("REGULAR_ANNUAL[coverage] * numLicenses - total");
    expect(source).toContain("<AnnualPrice plan={coverage}");
    expect(source).not.toMatch(/33%|until December 31/);
    const prior = execFileSync("git", ["show", "f05a31d:client/src/pages/Pricing.tsx"], { encoding: "utf8" });
    const handler = (s: string) => s.slice(s.indexOf("  /* CTA handler */"), s.indexOf("  /* License slider handler"));
    expect(handler(source)).toBe(handler(prior));
    expect(createHash("sha256").update(read("client/src/const.ts")).digest("hex")).toBe("36d47a957c9203d12558405d11c6077f34962dee0147ca56a398594352930a31");
  });
  it.each(["/pricing", "/females", "/use-cases/safety-app-for-women", "/integrations/ring"])("includes synchronized current plans before hydration on %s", async path => {
    const html = renderSeoHtml('<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>', await resolveMeta(path, "https://mysentry.ai"));
    if (path === "/integrations/ring") {
      expect(html).toContain(yearEndOfferHtml());
    } else expect(html).toContain(APPROVED_PAGE_HTML[path] ?? monthlyPricingSummaryHtml());
    for (const amount of [15, 30, 144, 288]) expect(html).toContain("$" + amount);
    expect(plain(html)).toMatch(/save 20% (?:with annual billing|compared with monthly billing)/i);
    expect(html).toContain('href="https://mysentry.ai' + path + '"');
    expect(html).not.toMatch(/33%|until December 31|\$(?:120|240)\b/);
  });
  it("does not put marketing offers on privacy or account deletion initial HTML", async () => {
    for (const path of ["/privacy", "/account-deletion"]) {
      const html = renderSeoHtml('<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>', await resolveMeta(path, "https://mysentry.ai"));
      expect(html).not.toContain("mysentry-pricing-offer");
    }
  });
});
