import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getEnterpriseSignupUrl, getSignupUrl } from "../client/src/const";
import { GuidePage } from "../client/src/pages/Guides";
import { GUIDE_CONTENT } from "../shared/website-20261230/guides";
import { APPROVED_PAGE_HTML } from "../shared/website-20261230/pages";
import { isNoindexPath } from "../shared/seo/indexability";
import { resolveMeta } from "./seo/resolve-meta";
import { renderSeoHtml } from "./seo/render-seo-html";

const trialSignupUrl = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";
const state = vi.hoisted(() => ({ seo: [] as any[] }));
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => React.createElement("div", null, children) }));
vi.mock("@/components/SEO", () => ({ default: (props: any) => { state.seo.push(props); return null; } }));
beforeEach(() => { vi.stubGlobal("React", React); state.seo = []; });
afterEach(() => vi.unstubAllGlobals());
const template = '<html><head><title>Default</title></head><body><div id="root"></div></body></html>';
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

function guideMarkup(path: string) {
  return renderToStaticMarkup(React.createElement(HelmetProvider, null, React.createElement(GuidePage, { path })));
}

describe("approved guide schema preservation with the real Helmet provider", () => {
  it.each(Object.entries(GUIDE_CONTENT))("retains every FAQ and HowTo step on %s", (path, content) => {
    const markup = guideMarkup(path);
    const seo = state.seo.at(-1);
    expect(seo.canonical).toBe(content.canonical);
    const faq = seo.schema.find((schema: any) => schema["@type"] === "FAQPage");
    const howTo = seo.schema.find((schema: any) => schema["@type"] === "HowTo");
    expect(faq.mainEntity).toEqual(content.faqs.map(item => ({
      "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer },
    })));
    expect(howTo.step).toEqual(content.steps.map((step, index) => ({
      "@type": "HowToStep", position: index + 1, name: step.title, text: step.description,
    })));
    for (const item of faq.mainEntity) expect(plain(markup)).toContain(item.acceptedAnswer.text);
    expect(markup.match(/data-approved-capture="checklist"/g)).toHaveLength(1);
  });

  it("preserves the five senior FAQs and exact backup/cancellation warning", () => {
    guideMarkup("/guides/senior-safety-planning");
    const faq = state.seo.at(-1).schema.find((item: any) => item["@type"] === "FAQPage");
    expect(faq.mainEntity).toHaveLength(5);
    const backup = faq.mainEntity.find((item: any) => item.name === "What should the backup plan include?");
    expect(backup.acceptedAnswer.text).toContain("charging, watch-phone connection and permission checks");
    expect(backup.acceptedAnswer.text).toContain("do not assume cancellation recalls a sent alert");
  });
});

describe("current public pricing and route governance", () => {
  it("renders verified price figures before hydration and keeps trial and Ring billing destinations separate", async () => {
    const html = renderSeoHtml(template, await resolveMeta("/pricing", "https://mysentry.ai"));
    for (const amount of [15, 30, 144, 288]) expect(html).toContain(`$${amount}`);
    expect(plain(html)).toMatch(/save 20% (?:with annual billing|compared with monthly billing)/i);
    expect(html).not.toMatch(/33%|until December 31|\$(?:10|20|120|240)\b/);
    expect(html).not.toMatch(/<del\b[^>]*>\$(?:15|30)<\/del>/);
    expect(html).toContain('id="pricing-plans"');
    expect(html).toContain(`href="${trialSignupUrl}">Start Your 7-Day Free Trial`);
    expect(html).toContain("$4.99/month per device");
    expect(html).toContain('href="https://ring.com/appstore/mysentry?q=mysen"');
    expect(html).toContain('rel="canonical" href="https://mysentry.ai/pricing"');
    expect(html).not.toContain("$96");
    expect(html).not.toContain("$192");
    expect(APPROVED_PAGE_HTML["/pricing"]).not.toMatch(/>Free plan</i);
  });

  it.each(["individual", "family"] as const)("retains %s checkout UUIDs", plan => {
    const suffix = plan === "individual" ? ["001", "002"] : ["003", "004"];
    for (const [index, cycle] of (["monthly", "yearly"] as const).entries()) {
      const url = new URL(getSignupUrl(plan, cycle));
      expect(url.origin).toBe("https://dashboard.mysentry.ai");
      expect(url.pathname).toBe("/website-auth/create-account");
      expect(url.searchParams.get("plan")).toBe(`550e8400-e29b-41d4-a716-446655440${suffix[index]}`);
    }
  });

  it.each(["employees_families", "employees_only"] as const)("retains %s enterprise UUIDs and licence handoff contract", coverage => {
    const suffix = coverage === "employees_families" ? ["005", "006"] : ["007", "008"];
    for (const [index, cycle] of (["monthly", "yearly"] as const).entries()) {
      const url = new URL(getEnterpriseSignupUrl(coverage, cycle, 7.9));
      expect(url.pathname).toBe("/create-saas-account");
      expect(url.searchParams.get("plan")).toBe(`550e8400-e29b-41d4-a716-446655440${suffix[index]}`);
      expect(url.searchParams.get("licences")).toBe("7");
      expect(url.searchParams.has("licenses")).toBe(false);
      expect(new URL(getEnterpriseSignupUrl(coverage, cycle, 1)).searchParams.get("licences")).toBe("2");
    }
  });

  it.each(["/seniors", "/families", "/use-cases/family-safety-app", "/guides/senior-safety-planning", "/guides"])("keeps canonical/noindex and one clean signup footer on %s", async path => {
    const html = renderSeoHtml(template, await resolveMeta(path, "https://mysentry.ai"));
    expect(html).toContain(`rel="canonical" href="https://mysentry.ai${path}"`);
    expect(html).toContain(`name="robots" content="${isNoindexPath(path) ? "noindex,follow" : "index,follow"}"`);
    expect(html.match(/data-approved-capture="footer"/g)).toHaveLength(1);
    expect(html).not.toContain("Email sending is not active.");
    expect(html).toContain("Safety tips for the people you love.");
    expect(html.match(/src="\/approved-capture\.20261230-list\.js"/g)).toHaveLength(1);
  });
});
