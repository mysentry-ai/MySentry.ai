import { describe, expect, it } from "vitest";
import { getSignupUrl } from "./const";
import { getPlanSignupUrl } from "../../shared/plan-signup";
import pricing from "../../shared/website-20261230/pricing";
import { APPROVED_PAGE_HTML } from "../../shared/website-20261230/pages";
import { renderApprovedPage } from "../../shared/website-20261230/template";
import { resolveMeta } from "../../server/seo/resolve-meta";
import { renderSeoHtml } from "../../server/seo/render-seo-html";

const trialSignupUrl = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";
const cases = [
  ["individual", "monthly", "550e8400-e29b-41d4-a716-446655440001"],
  ["individual", "yearly", "550e8400-e29b-41d4-a716-446655440002"],
  ["family", "monthly", "550e8400-e29b-41d4-a716-446655440003"],
  ["family", "yearly", "550e8400-e29b-41d4-a716-446655440004"],
] as const;
const template = '<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>';
const urlFor = (uuid: string) => `https://dashboard.mysentry.ai/website-auth/create-account?plan=${uuid}`;

function paidAnchor(html: string, plan: string, cycle: string): string | undefined {
  return [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)]
    .map(match => match[0])
    .find(anchor => anchor.includes(`data-plan-signup="${plan}"`) && anchor.includes(`data-billing-cycle="${cycle}"`));
}

describe("restored original pricing signup destinations", () => {
  it.each(cases)("keeps the exact original %s %s URL in both helper APIs", (plan, cycle, uuid) => {
    expect(getSignupUrl(plan, cycle)).toBe(urlFor(uuid));
    expect(getPlanSignupUrl(plan, cycle)).toBe(urlFor(uuid));
  });

  it.each(cases)("renders the %s %s paid link before hydration and in the React registry", async (plan, cycle, uuid) => {
    const shared = renderApprovedPage(pricing);
    const initial = renderSeoHtml(template, await resolveMeta("/pricing", "https://mysentry.ai"));
    expect(APPROVED_PAGE_HTML["/pricing"]).toBe(shared);
    for (const html of [shared, initial]) {
      const anchor = paidAnchor(html, plan, cycle);
      expect(anchor).toBeDefined();
      expect(anchor).toContain(`href="${urlFor(uuid)}"`);
      expect(anchor).toContain('target="_blank"');
      expect(anchor).toContain('rel="noopener noreferrer"');
      expect(anchor).toContain(`Choose ${cycle}`);
      expect(anchor).not.toContain('href="/get"');
    }
  });

  it("keeps trial and Ring actions separate with the restored monthly and 20%-discounted yearly prices", () => {
    const html = renderApprovedPage(pricing);
    expect((html.match(/data-plan-signup=/g) || [])).toHaveLength(4);
    expect(html).toContain(`href="${trialSignupUrl}">Start Your 7-Day Free Trial`);
    expect(html).toContain('href="https://ring.com/appstore/mysentry?q=mysen"');
    for (const amount of ["$15", "$144", "$30", "$288", "$4.99"]) {
      expect(html).toContain(amount);
    }
    expect(html).toContain("Save 20% compared with monthly billing");
    expect(html).not.toMatch(/\$(?:10|20|120|240)\b|33%|December 31/);
    expect(html).toContain("6 people total");
    expect(html).not.toContain(">Free plan<");
  });
});
