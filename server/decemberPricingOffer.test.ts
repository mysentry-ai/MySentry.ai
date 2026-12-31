import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MonthlyPrice, OfferText } from "../client/src/components/MonthlyPrice";
import { REGULAR_MONTHLY, PROMOTIONAL_MONTHLY, REGULAR_ANNUAL, ANNUAL_PRICES, MONTHLY_OFFER_LABEL, MONTHLY_OFFER_DISPLAY_LABEL } from "../shared/monthly-pricing";
import { monthlyPricingSummaryHtml, withCurrentMonthlyArticlePrices } from "../shared/monthly-pricing-html";
import { APPROVED_PAGE_HTML } from "../shared/website-20261230/pages";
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
const expired = /33\s*%|until December 31|\$(?:120|240)(?:\.00)?(?:\b|<)/i;

describe("Current monthly plans after the December promotion removal", () => {
  it("uses the full monthly basis and reserves the 20% discount for annual billing", () => {
    expect(REGULAR_MONTHLY).toEqual({ individual: 15, family: 30 });
    expect(PROMOTIONAL_MONTHLY).toBe(REGULAR_MONTHLY);
    expect(REGULAR_ANNUAL).toEqual({ individual: 180, family: 360 });
    expect(ANNUAL_PRICES).toEqual({ individual: 144, family: 288 });
    expect(MONTHLY_OFFER_LABEL).toBe("Save 20% with annual billing");
    expect(MONTHLY_OFFER_DISPLAY_LABEL).toBe(MONTHLY_OFFER_LABEL);
  });
  it.each([1, 2, 50, 10000])("renders exactly one undiscounted monthly total for %i licenses", licenses => {
    for (const plan of ["individual", "family"] as const) {
      const html = renderToStaticMarkup(createElement(MonthlyPrice, { plan, licenses, precision: true }));
      const amount = "$" + (REGULAR_MONTHLY[plan] * licenses).toLocaleString("en-US", { minimumFractionDigits: 2 });
      expect(text(html).trim()).toBe(amount);
      expect(html).toContain('data-pricing-cycle="monthly"');
      expect(html).not.toContain("<del");
      expect(html).not.toMatch(/33%|December|off until/);
    }
  });
  it("leaves current unannotated price copy and unrelated content unchanged", () => {
    const copy = "Family $30/month. Yearly $288, save 20% with annual billing. Ring $4.99/month per device is separate.";
    const html = renderToStaticMarkup(createElement(OfferText, { text: copy }));
    expect(text(html).trim()).toBe(copy);
    expect(html).not.toContain("<del");
    expect(renderToStaticMarkup(createElement(OfferText, { text: "A saved place, 15 minutes away." }))).toBe("A saved place, 15 minutes away.");
  });
  it("normalizes only an explicitly annotated expired monthly offer to the full monthly price", () => {
    const html = renderToStaticMarkup(createElement(OfferText, { text: "$20/month (regular $30/month; 33% off until December 31). Ring $4.99/month per device is separate." }));
    expect(html.replace(/<[^>]+>/g, "").trim()).toBe("$30/month. Ring $4.99/month per device is separate.");
    expect(html).not.toContain("<del");
    expect(html).not.toMatch(expired);
  });
  it.each([["Family", FAMILY_V4_HTML], ["Seniors", SENIORS_V6_HTML], ["Nurses", NURSES_V15_HTML], ["How It Works", HOW_IT_WORKS_V14_HTML]])("puts current plans in %s initial/hydrated source", (_, html) => {
    for (const t of ["$15", "$30", "$144", "$288"]) expect(html).toContain(t);
    expect(text(html)).toMatch(/save 20% with annual billing/i);
    expect(html).not.toMatch(expired);
    expect(html).not.toMatch(/<del\b[^>]*>\$(?:15|30)<\/del>/);
    expect(html).toMatch(/included in all paid plans/i);
    expect(html).toContain("6 people total");
    expect(html).toContain("$4.99/month");
    expect(html).not.toMatch(/[\u2013\u2014]/);
  });
  it("starts the homepage at full monthly prices and keeps the separate Ring offer", () => {
    expect(home).toMatch(/<span[^>]*id="iprice"[^>]*>\$15<\/span>/);
    expect(home).toMatch(/<span[^>]*id="fprice"[^>]*>\$30<\/span>/);
    expect(home).toMatch(/<del[^>]*id="iregular"[^>]*\bhidden(?:="")?[^>]*>\$180<\/del>/);
    expect(home).toMatch(/<del[^>]*id="fregular"[^>]*\bhidden(?:="")?[^>]*>\$360<\/del>/);
    expect(home).not.toMatch(expired);
    expect(home).toContain("$4.99");
    expect(home).toContain("overview-video.2b64d942faa3.js");
  });
  it("switches annual totals and comparisons back to undiscounted monthly billing", () => {
    const elements: Record<string, any> = {};
    const select = (id: string) => elements[id] ||= { textContent: "", hidden: false, setAttribute(name: string, value: any) { this[name] = value; } };
    const body = controller.match(/function billing\(year\)\{([^}]+)\}/)![1];
    const run = new Function("$", "year", body);
    run(select, false);
    expect(select("#iprice").textContent).toBe("$15"); expect(select("#fprice").textContent).toBe("$30");
    expect(select("#iregular").hidden).toBe(true); expect(select("#fregular").hidden).toBe(true);
    expect(select("#ibill").textContent).not.toMatch(/33%|December|\$10/);
    run(select, true);
    expect(select("#iprice").textContent).toBe("$144"); expect(select("#fprice").textContent).toBe("$288");
    expect(select("#iregular").textContent).toBe("$180"); expect(select("#fregular").textContent).toBe("$360");
    expect(select("#iregular").hidden).toBe(false); expect(select("#fregular").hidden).toBe(false);
    expect(select("#ibill").textContent).toMatch(/20%/);
    run(select, false);
    expect(select("#iregular").hidden).toBe(true); expect(select("#fregular").hidden).toBe(true);
    expect(select("#iprice").textContent).toBe("$15"); expect(select("#fprice").textContent).toBe("$30");
  });
  it("uses confirmed annual prices and compares reductions only against the full annual basis", () => {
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
    const html = renderSeoHtml(template, await resolveMeta("/pricing", "https://mysentry.ai"));
    expect(html).toContain(APPROVED_PAGE_HTML["/pricing"]);
    for (const amount of [15, 30, 144, 288]) expect(html).toContain("$" + amount);
    expect(text(html)).toMatch(/save 20% compared with monthly billing/i);
    expect(html).toContain('href="https://mysentry.ai/pricing"');
    expect(ROUTE_META["/pricing"].description).toContain(MONTHLY_OFFER_LABEL);
    expect(ROUTE_META["/pricing-legacy"].description).toContain("not current");
    expect(html).not.toMatch(expired);
  });
  it("updates only current Individual/Family article clauses without stored-record writes", () => {
    const before = '<p>Individual $15/month or $144/year. Family $30/month or $288/year. Device and connection limits apply.</p><p>A Ring offer costs $4.99/month per device.</p><p>Insurance costs $30/month.</p>';
    const after = withCurrentMonthlyArticlePrices(before);
    for (const amount of [15, 30, 144, 288]) expect(after).toContain("$" + amount);
    expect(after).not.toMatch(expired);
    expect(after).not.toMatch(/<del\b[^>]*>\$(?:15|30)<\/del>/);
    expect(after).toContain('>$180</del>');
    expect(after).toContain('>$360</del>');
    expect(after).toContain("Device and connection limits apply.");
    expect(after).toContain("<p>A Ring offer costs $4.99/month per device.</p>");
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
