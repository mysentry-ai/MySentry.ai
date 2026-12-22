import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MonthlyPrice, OfferText } from "../client/src/components/MonthlyPrice";
import { REGULAR_MONTHLY, PROMOTIONAL_MONTHLY, ANNUAL_PRICES, MONTHLY_OFFER_LABEL } from "../shared/monthly-pricing";
import { monthlyPricingSummaryHtml, withCurrentMonthlyArticlePrices } from "../shared/monthly-pricing-html";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
import { ROUTE_META } from "../shared/seo/route-meta";
import { resolveMeta } from "./seo/resolve-meta";
import { renderSeoHtml } from "./seo/render-seo-html";

const read = (p: string) => readFileSync(p, "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const pricing = read("client/src/pages/Pricing.tsx");
const controller = read("client/public" + home.match(/src="([^"]*homepage-1[^"]*\.js)"/)![1]);
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("Owner-authorized December 22 monthly pricing offer", () => {
  it("retains the monthly offer alongside the newly authorized annual sale", () => {
    expect(REGULAR_MONTHLY).toEqual({ individual: 15, family: 30 });
    expect(PROMOTIONAL_MONTHLY).toEqual({ individual: 10, family: 20 });
    expect(ANNUAL_PRICES).toEqual({ individual: 120, family: 240 });
    expect(MONTHLY_OFFER_LABEL).toBe("33% off until December 31");
  });
  it.each([1, 2, 50, 10000])("renders correct regular and promotional license totals for %i licenses", licenses => {
    for (const plan of ["individual", "family"] as const) {
      const html = renderToStaticMarkup(createElement(MonthlyPrice, { plan, licenses, precision: true }));
      const regular = "$" + (REGULAR_MONTHLY[plan] * licenses).toLocaleString("en-US", { minimumFractionDigits: 2 });
      const sale = "$" + (PROMOTIONAL_MONTHLY[plan] * licenses).toLocaleString("en-US", { minimumFractionDigits: 2 });
      expect(html).toContain("<del"); expect(html).toContain(regular); expect(html).toContain(sale);
    }
  });
  it("renders explicitly annotated structured price strings, leaving other content alone", () => {
    const html = renderToStaticMarkup(createElement(OfferText, { text: "$20/month (regular $30/month; 33% off until December 31) or $240/year (regular $288/year). Ring $4.99/month per device is separate." }));
    expect(html).toContain("<del");
    for (const t of ["$20", "$30", "$288", "$240", "$4.99/month", MONTHLY_OFFER_LABEL]) expect(text(html)).toContain(t);
    expect(renderToStaticMarkup(createElement(OfferText, { text: "A saved place, 15 minutes away." }))).toBe("A saved place, 15 minutes away.");
  });
  it.each([["Family", FAMILY_V4_HTML], ["Seniors", SENIORS_V6_HTML], ["Nurses", NURSES_V15_HTML], ["How It Works", HOW_IT_WORKS_V14_HTML]])("puts the offer in current %s initial/hydrated source", (_, html) => {
    for (const t of ["$15", "$10", "$30", "$20", "$144", "$288", MONTHLY_OFFER_LABEL]) expect(html).toContain(t);
    expect(html).toContain('class="mysentry-regular-price"');
    expect(html).toMatch(/included in all paid plans/i);
    expect(html).toContain("6 people total");
    expect(html).toContain("$4.99/month");
    expect(html).not.toMatch(/[\u2013\u2014]/);
  });
  it("keeps homepage regular prices beside discounted values and the separate Ring offer", () => {
    expect(home).toMatch(/<del[^>]*id="iregular"[^>]*>\$15<\/del>\s*<span[^>]*id="iprice"[^>]*>\$10<\/span>/);
    expect(home).toMatch(/<del[^>]*id="fregular"[^>]*>\$30<\/del>\s*<span[^>]*id="fprice"[^>]*>\$20<\/span>/);
    expect(home).toContain(MONTHLY_OFFER_LABEL);
    expect(home).toContain("$4.99");
    expect(home).toContain("overview-video.2b64d942faa3.js");
  });
  it("switches annual values back to the monthly deal without deleting regular prices", () => {
    const elements: Record<string, any> = {};
    const select = (id: string) => elements[id] ||= { textContent: "", hidden: false, setAttribute(name: string, value: any) { this[name] = value; } };
    const body = controller.match(/function billing\(year\)\{([^}]+)\}/)![1];
    const run = new Function("$", "year", body);
    run(select, false);
    expect(select("#iprice").textContent).toBe("$10"); expect(select("#fprice").textContent).toBe("$20");
    expect(select("#ibill").textContent).toContain(MONTHLY_OFFER_LABEL);
    run(select, true);
    expect(select("#iprice").textContent).toBe("$120"); expect(select("#fprice").textContent).toBe("$240");
    expect(select("#iregular").textContent).toBe("$144"); expect(select("#fregular").textContent).toBe("$288");
    expect(select("#iregular").hidden).toBe(false); expect(select("#fregular").hidden).toBe(false);
    expect(select("#ibill").textContent).not.toContain(MONTHLY_OFFER_LABEL);
    run(select, false);
    expect(select("#iregular").hidden).toBe(false); expect(select("#fregular").hidden).toBe(false);
    expect(select("#iprice").textContent).toBe("$10");
  });
  it("uses confirmed annual prices and compares reductions only against original annual prices", () => {
    expect(pricing).toContain("individual_yearly: ANNUAL_PRICES.individual");
    expect(pricing).toContain("family_yearly: ANNUAL_PRICES.family");
    expect(pricing).toContain("REGULAR_ANNUAL[coverage] * numLicenses - total");
    expect(pricing).toContain("Reduction from original yearly price");
    expect(pricing).not.toContain('description="Save more with annual billing."');
  });
  it("does not alter existing signup UUID mappings or enterprise license handoffs", () => {
    expect(read("client/src/const.ts")).toContain("550e8400-e29b-41d4-a716-446655440001");
    expect(read("client/src/const.ts")).toContain("550e8400-e29b-41d4-a716-446655440008");
    expect(read("client/src/const.ts")).toContain("url.searchParams.set('licences', String(safeLicences))");
    expect(pricing).toContain("getEnterpriseSignupUrl(enterpriseCoverage, billingCycle, licenses)");
  });
  it("renders semantic pricing before hydration while preserving route governance", async () => {
    const template = '<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>';
    const meta = await resolveMeta("/pricing", "https://mysentry.ai");
    const html = renderSeoHtml(template, meta);
    expect(html).toContain(monthlyPricingSummaryHtml());
    expect(html).toContain('href="https://mysentry.ai/pricing"');
    expect(ROUTE_META["/pricing"].description).toContain(MONTHLY_OFFER_LABEL);
    expect(ROUTE_META["/pricing-legacy"].description).toContain("not current");
  });
  it("updates only current Individual/Family monthly article clauses without stored-record writes", () => {
    const before = '<p>Individual $15/month or $144/year. Family $30/month or $288/year. Device and connection limits apply.</p><p>A Ring offer costs $4.99/month per device.</p><p>Insurance costs $30/month.</p>';
    const after = withCurrentMonthlyArticlePrices(before);
    expect(after).toContain('<del class="mysentry-regular-price">$15</del>');
    expect(after).toContain('<del class="mysentry-regular-price">$30</del>');
    expect(after).toContain("$10"); expect(after).toContain("$20"); expect(after).toContain(MONTHLY_OFFER_LABEL);
    expect(after).toContain("$144</del>"); expect(after).toContain("$288</del>");
    expect(after).toContain("$120</span>"); expect(after).toContain("$240</span>");
    expect(after).toContain("Device and connection limits apply.");
    expect(after).toContain("<p>Insurance costs $30/month.</p>");
    expect(withCurrentMonthlyArticlePrices(after)).toBe(after);
  });
  it("preserves Dockerfile and the exact historical Ring announcement", () => {
    const hash = (p: string) => createHash("sha256").update(read(p)).digest("hex");
    expect(hash("Dockerfile")).toBe("6b3f5e6288367846f8c214f1b60f656809f4570a4d4d01681ffaa64a4a27a0c4");
    expect(hash("shared/seo/exact-ring-press-release.ts")).toBe("4a044ac1ad7ec24eccdf68b6ff83fb321c5528a85872905da77f04ce3e4ce099");
    const blog = read("client/src/pages/BlogPost.tsx");
    expect(blog).toMatch(/isExactRingPressRelease\s*\? optimizePublicImageHtml\(post\.contentHtml \|\| ''\)/);
    expect(blog).toContain('aria-label="Current service terms"');
  });
  it("keeps semantic price styling readable and uses fresh public asset URLs", () => {
    const css = read("client/public" + home.match(/href="([^"]*monthly-offer[^"]*\.css)"/)![1]);
    expect(css).toBe(read("client/src/styles/monthly-offer.css"));
    expect(css).toContain("text-decoration: line-through !important");
    expect(css).toContain(".price [hidden] { display: none !important; }");
    expect(css).toContain("white-space: normal");
    expect(css).toContain("font-size: max(.65em, 12px)");
    expect(read("client/src/index.css")).toContain('@import "./styles/monthly-offer.css";');
    expect(css).toContain("font-size: 28px !important");
    expect(pricing).toContain('mode === "b2b" && calculated.displayPrice >= 10000');
  });
});
