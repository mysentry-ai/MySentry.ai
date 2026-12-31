import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MonthlyPrice, AnnualPrice } from "../client/src/components/MonthlyPrice";
import { getSignupUrl } from "../client/src/const";
import { REGULAR_MONTHLY, PROMOTIONAL_MONTHLY, REGULAR_ANNUAL, ANNUAL_PRICES, MONTHLY_OFFER_LABEL, MONTHLY_OFFER_DISPLAY_LABEL } from "../shared/monthly-pricing";
import { annualPriceHtml, currentPlanPriceHtml, monthlyPriceHtml, withCurrentMonthlyArticlePrices } from "../shared/monthly-pricing-html";
import { NEW_YEAR_HEADLINE, NEW_YEAR_MESSAGE, yearEndOfferHtml } from "../shared/year-end-offer";
import { FREE_TRIAL_SIGNUP_URL, PLAN_SIGNUP_UUIDS, getPlanSignupUrl } from "../shared/plan-signup";
import { APPROVED_PAGE_HTML } from "../shared/website-20261230/pages";
import partners from "../shared/website-20261230/partners";
import { renderApprovedPage } from "../shared/website-20261230/template";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
import { FAMILY_GPS_FEATURE_HTML } from "../shared/family-gps";
import { PUBLIC_HEADER_HTML } from "../client/src/components/public-shell/publicShellMarkup";
import { resolveMeta } from "./seo/resolve-meta";
import { renderSeoHtml } from "./seo/render-seo-html";

const read = (file: string) => readFileSync(file, "utf8");
const plain = (html: string) => html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const inlineText = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const template = '<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>';
const signupBase = "https://dashboard.mysentry.ai/website-auth/create-account?plan=";
const expectedUuid = {
  individual: { monthly: "550e8400-e29b-41d4-a716-446655440001", yearly: "550e8400-e29b-41d4-a716-446655440002" },
  family: { monthly: "550e8400-e29b-41d4-a716-446655440003", yearly: "550e8400-e29b-41d4-a716-446655440004" },
};
const currentPages: Record<string, string> = {
  ...APPROVED_PAGE_HTML,
  "/": read("client/public/mysentry-homepage-v14.html"),
  "/families": FAMILY_V4_HTML,
  "/use-cases/family-safety-app": FAMILY_V4_HTML,
  "/seniors": SENIORS_V6_HTML,
  "/nurses": NURSES_V15_HTML,
  "/how-it-works": HOW_IT_WORKS_V14_HTML,
  "/features/family-gps": FAMILY_GPS_FEATURE_HTML,
};

function assertNoExpiredPublicPricing(html: string) {
  expect(html).not.toMatch(/33\s*%|(?:until|through|ends? on|expires?)\s+December\s+31|December\s+31[^<\n]{0,80}(?:offer|sale|discount)/i);
  expect(plain(html)).not.toMatch(/\$(?:10|20|120|240)(?:\.00)?(?:\b|\s*\/)/);
  expect(html).not.toMatch(/<del\b[^>]*>\s*\$(?:15|30)(?:\.00)?\s*<\/del>/);
}

describe("New Year 2027 public website release", () => {
  it("defines exact annual savings from twelve full monthly payments, not the expired monthly promotion", () => {
    expect(REGULAR_MONTHLY).toEqual({ individual: 15, family: 30 });
    expect(PROMOTIONAL_MONTHLY).toBe(REGULAR_MONTHLY);
    expect(REGULAR_ANNUAL).toEqual({ individual: 180, family: 360 });
    expect(ANNUAL_PRICES).toEqual({ individual: 144, family: 288 });
    for (const plan of ["individual", "family"] as const) {
      expect(REGULAR_ANNUAL[plan]).toBe(REGULAR_MONTHLY[plan] * 12);
      expect(ANNUAL_PRICES[plan] * 100).toBe(REGULAR_MONTHLY[plan] * 12 * 80);
    }
    expect(MONTHLY_OFFER_LABEL).toBe("Save 20% with annual billing");
    expect(MONTHLY_OFFER_DISPLAY_LABEL).toBe(MONTHLY_OFFER_LABEL);
  });

  it.each([1, 3, 25, 10000])("multiplies both public plan amounts correctly for %i licenses", licenses => {
    for (const plan of ["individual", "family"] as const) {
      const money = (amount: number) => "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const monthly = renderToStaticMarkup(createElement(MonthlyPrice, { plan, licenses, precision: true }));
      expect(plain(monthly)).toBe(money(REGULAR_MONTHLY[plan] * licenses));
      expect(monthly).not.toContain("<del");
      const annual = renderToStaticMarkup(createElement(AnnualPrice, { plan, licenses, precision: true }));
      expect(annual).toContain(`>${money(REGULAR_ANNUAL[plan] * licenses)}</del>`);
      expect(annual).toContain(`>${money(ANNUAL_PRICES[plan] * licenses)}</span>`);
      expect(annual.match(/<del\b/g)).toHaveLength(1);
    }
  });

  it("uses the exact readable current plan sentences with no monthly comparison", () => {
    expect(inlineText(currentPlanPriceHtml("individual"))).toBe("Individual $15/month. Yearly $144, save 20% with annual billing.");
    expect(inlineText(currentPlanPriceHtml("family"))).toBe("Family $30/month. Yearly $288, save 20% with annual billing.");
    for (const plan of ["individual", "family"] as const) {
      expect(inlineText(monthlyPriceHtml(plan))).toBe("$" + REGULAR_MONTHLY[plan]);
      expect(monthlyPriceHtml(plan)).not.toContain("<del");
    }
  });

  it("keeps article formatting idempotent without nesting annual or monthly price spans", () => {
    const before = '<p>Individual $15/month or <strong>$144</strong>/year. Family $30/month or $288/year. Settings and connectivity apply.</p>';
    const after = withCurrentMonthlyArticlePrices(before);
    expect(after.match(/class="mysentry-annual-price"/g)).toHaveLength(2);
    expect(after).toContain(monthlyPriceHtml("individual"));
    expect(after).toContain(monthlyPriceHtml("family"));
    expect(withCurrentMonthlyArticlePrices(after)).toBe(after);
    expect(withCurrentMonthlyArticlePrices(withCurrentMonthlyArticlePrices(after))).toBe(after);
    expect(after).toContain("Settings and connectivity apply.");
    expect(withCurrentMonthlyArticlePrices('<p>A budget of $144/year.</p>')).toBe('<p>A budget of $144/year.</p>');
  });

  it("preserves an existing annual price while formatting other plain clauses in the same paragraph", () => {
    const rendered = annualPriceHtml("individual");
    const before = `<p>Individual ${rendered}/year. Family $30/month or <strong>$288</strong>/year.</p>`;
    const after = withCurrentMonthlyArticlePrices(before);
    expect(after).toContain(rendered);
    expect(after).toContain(monthlyPriceHtml("family"));
    expect(after).toContain(annualPriceHtml("family"));
    expect(after.match(/class="mysentry-annual-price"/g)).toHaveLength(2);
    expect(withCurrentMonthlyArticlePrices(after)).toBe(after);
  });

  it("retains the banner API but presents an accessible safety-planning note, not a sale", () => {
    expect(NEW_YEAR_HEADLINE).toBe("Start the new year with a safety plan for your people.");
    expect(NEW_YEAR_MESSAGE).toBe("Keep your family connected with health awareness, safety alerts and a plan for help.");
    const banner = yearEndOfferHtml();
    expect(banner).toContain('class="year-end-offer new-year-banner"');
    expect(banner).toContain('role="note" aria-label="New Year safety planning"');
    expect(banner).toContain(`<span class="ye-heading">${NEW_YEAR_HEADLINE}</span>`);
    expect(banner).toContain(`<span class="ye-message">${NEW_YEAR_MESSAGE}</span>`);
    expect(plain(banner)).toBe(`${NEW_YEAR_HEADLINE} ${NEW_YEAR_MESSAGE}`);
    expect(banner).not.toMatch(/\$|\d+%|December|<del\b|ye-deadline/);
  });

  it.each(Object.entries(currentPages))("removes expired pricing from the active %s template", (path, html) => {
    assertNoExpiredPublicPricing(html);
    if (path !== "/partners") expect(html).toContain(yearEndOfferHtml());
    for (const [, src] of html.matchAll(/(?:src|poster)="(\/[^"?#]+\.(?:webp|png|jpg|svg|mp4))(?:[?#][^"]*)?"/g)) {
      // Managed /manus-storage paths are intentionally served through existing aliases.
      if (!src.startsWith("/manus-storage/")) expect(existsSync("client/public" + src), `${path}: ${src}`).toBe(true);
    }
  });

  it.each([...Object.keys(currentPages).filter(path => path !== "/"), "/use-cases/safety-app-for-women"])("serves no expired promotion before hydration on %s", async path => {
    const meta = await resolveMeta(path, "https://mysentry.ai");
    expect(meta.found, path).toBe(true);
    const html = renderSeoHtml(template, meta);
    assertNoExpiredPublicPricing(html);
    if (path !== "/partners" && path in currentPages) expect(html).toContain(yearEndOfferHtml());
  });

  it("removes Lynn Sarni contact details from the entire partner page and uses the existing contact route", async () => {
    const content = renderApprovedPage(partners);
    const initial = renderSeoHtml(template, await resolveMeta("/partners", "https://mysentry.ai"));
    for (const html of [content, initial]) {
      expect(html).not.toMatch(/lynn|sarni|mailto:lynn\.sarni@rrms\.com/i);
      expect(html).not.toMatch(/href="mailto:/);
      expect(html).toContain('href="/contact"');
      expect(html).toContain('id="partner-close"');
      expect(html).toContain('href="#partner-close"');
      expect(plain(html)).toContain("Current public plans");
      expect(plain(html)).not.toMatch(/current public sale|Current public plan offers|December 31|33%/i);
    }
    expect(partners.cta).toEqual({ text: "Become a partner", href: "#partner-close" });
    expect(read("client/src/App.tsx")).toContain('<Route path="/contact" component={Contact} />');
    const contact = await resolveMeta("/contact", "https://mysentry.ai");
    expect(contact.found).toBe(true);
    expect(contact.canonicalPath).toBe("/contact");
    // Commercial examples and commissions are unrelated to public-plan pricing.
    expect(plain(content)).toContain("25 percent of the $8 employer price");
    for (const amount of ["$7.50", "$13,800", "$89,700", "$149,040"]) expect(content).toContain(amount);
  });

  it("keeps all four paid-plan UUID mappings and every approved pricing-card signup destination", () => {
    expect(PLAN_SIGNUP_UUIDS).toEqual(expectedUuid);
    const pricing = APPROVED_PAGE_HTML["/pricing"];
    for (const plan of ["individual", "family"] as const) {
      for (const cycle of ["monthly", "yearly"] as const) {
        const expected = signupBase + expectedUuid[plan][cycle];
        expect(getPlanSignupUrl(plan, cycle)).toBe(expected);
        expect(getSignupUrl(plan, cycle)).toBe(expected);
        const anchor = [...pricing.matchAll(/<a\b[^>]*>/g)].map(match => match[0]).find(tag => tag.includes(`data-plan-signup="${plan}"`) && tag.includes(`data-billing-cycle="${cycle}"`));
        expect(anchor).toBeDefined();
        expect(anchor).toContain(`href="${expected}"`);
      }
    }
    const familyTrial = signupBase + expectedUuid.family.monthly;
    expect(FREE_TRIAL_SIGNUP_URL).toBe(familyTrial);
    expect(PUBLIC_HEADER_HTML).toContain(`class="header-cta" href="${familyTrial}"`);
    const home = currentPages["/"];
    const hero = home.match(/<section\b[^>]*id="hero"[^>]*>[\s\S]*?<\/section>/)![0];
    expect(hero).toContain(`class="btn trial-link" href="${familyTrial}"`);
  });

  it("keeps monthly price-card totals plain and compares annual billing against $180/$360", () => {
    const cards = [...APPROVED_PAGE_HTML["/pricing"].matchAll(/<article class="approved-pricing-card"[\s\S]*?<\/article>/g)].map(match => match[0]);
    expect(cards).toHaveLength(2);
    for (const [index, plan] of (["individual", "family"] as const).entries()) {
      const card = cards[index];
      const monthly = card.match(/<dd>[^]*?<\/dd>/)![0];
      expect(inlineText(monthly)).toBe(`$${REGULAR_MONTHLY[plan]}/month.`);
      expect(monthly).not.toContain("<del");
      expect(card).toContain(`>$${ANNUAL_PRICES[plan]}</strong>`);
      expect(plain(card)).toContain(`$${ANNUAL_PRICES[plan]} /year.`);
      expect(plain(card)).toMatch(/save 20% compared with monthly billing, billed annually/i);
      assertNoExpiredPublicPricing(card);
    }
  });

  it("retains the separate $4.99 Ring product and its destination", () => {
    const pricing = APPROVED_PAGE_HTML["/pricing"];
    expect(pricing).toContain("$4.99/month per device through the Ring App Store");
    expect(pricing).toContain('href="https://ring.com/appstore/mysentry?q=mysen"');
    expect(pricing).toContain("Ring and MySentry subscriptions have separate billing and terms.");
    expect(currentPages["/"]).toContain("$4.99");
  });

  it("keeps Dockerfile and the historical Ring announcement unchanged and does not add .dockerignore", () => {
    const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
    expect(sha("Dockerfile")).toBe("6b3f5e6288367846f8c214f1b60f656809f4570a4d4d01681ffaa64a4a27a0c4");
    expect(sha("shared/seo/exact-ring-press-release.ts")).toBe("4a044ac1ad7ec24eccdf68b6ff83fb321c5528a85872905da77f04ce3e4ce099");
    expect(existsSync(".dockerignore")).toBe(false);
  });
});
