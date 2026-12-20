import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { isNoindexPath } from "../shared/seo/indexability";
import { ROUTE_META } from "../shared/seo/route-meta";
import { injectRoutePreloads } from "./routePreloads";
const read = (p: string) => readFileSync(p, "utf8");
const require = createRequire(import.meta.url);
const postcss = require("postcss");
const INVITE = "https://dashboard.mysentry.ai/mySentryApp?hash=71adf117e28f04b2e52010bccac7797138f2fe571a191104199090c9a9ca00f5";

describe("supplied V15 nurses staging campaign", () => {
  it("retains exact headline and ordered seven sections", () => {
    expect(NURSES_V15_HTML).toContain("Can’t call for help?<br/><em>Have backup.</em>");
    expect([...NURSES_V15_HTML.matchAll(/<section[^>]+id="([^"]+)"/g)].map(m => m[1])).toEqual(["hero", "your-day", "response", "features", "partner", "value", "getting-started"]);
    expect((NURSES_V15_HTML.match(/<h1>/g) || []).length).toBe(1);
  });
  it("preserves every partner CTA hash and supplied code", () => {
    const urls = [...NURSES_V15_HTML.matchAll(/data-offer="" href="([^"]+)"/g)].map(m => m[1]);
    expect(urls).toHaveLength(5); expect(urls.every(u => u === INVITE)).toBe(true);
    expect(NURSES_V15_HTML).toContain("5A4W8GB8");
    expect(NURSES_V15_HTML).toContain("mysentry-partner-invitation-qr-code-ff54abcb.png");
  });
  it("retains two plans and does not carry forward the old proposed offer or fictional stories", () => {
    expect(NURSES_V15_HTML).toContain("<span>$10</span>"); expect(NURSES_V15_HTML).toContain("<span>$20</span>");
    expect(NURSES_V15_HTML).toContain("Up to 6 people");
    for (const s of ["14-day", "first paid month", "Fictional example"]) expect(NURSES_V15_HTML).not.toContain(s);
  });
  it("keeps supplied video IDs, no eager iframe, and corrected published review attribution", () => {
    expect(NURSES_V15_HTML).toContain('data-video="vQEPTA4Dm5U"'); expect(NURSES_V15_HTML).toContain('data-video="nTBM6C-vT5U"');
    expect(NURSES_V15_HTML).not.toContain("<iframe"); expect(NURSES_V15_HTML).toContain("Timmy L Brookshire");
    expect(NURSES_V15_HTML).toContain("App Store overall: 5.0 / 5");
    expect(NURSES_V15_HTML).not.toContain("AggregateRating");
  });
  it("keeps original app imagery, eleven native FAQs, two badge rows and lossless QR", () => {
    expect((NURSES_V15_HTML.match(/<details>/g) || []).length).toBe(11);
    expect((NURSES_V15_HTML.match(/data-store="/g) || []).length).toBe(6);
    expect((NURSES_V15_HTML.match(/class="scene-card/g) || []).length).toBe(4);
    expect((NURSES_V15_HTML.match(/class="service-slide/g) || []).length).toBe(3);
    expect(NURSES_V15_HTML).not.toContain("data:image");
  });
  it("uses existing shared layout and route-scoped teardown, with zoom permitted", () => {
    const source = read("client/src/pages/Nurses.tsx");
    expect(source).toContain("<Layout>"); expect(source).not.toContain("<Navbar"); expect(source).not.toContain("<Footer");
    expect(source).toContain("return initializeNursesV15(root.current)");
    expect(source).toContain("viewport-fit=cover"); expect(source).not.toContain("maximum-scale");
  });
  it("scopes every CSS rule and namespaces keyframes", () => {
    const tree = postcss.parse(read("client/src/pages/nurses-v15.css"));
    tree.walkRules((rule: any) => {
      let p = rule.parent; while (p) { if (p.type === "atrule" && p.name.endsWith("keyframes")) return; p = p.parent; }
      expect(rule.selectors.every((s: string) => s.startsWith(".nurses-v15")), rule.selector).toBe(true);
    });
    tree.walkAtRules((rule: any) => { if (rule.name.endsWith("keyframes")) expect(rule.params).toMatch(/^nurses-v15-/); });
  });
  it("keeps staging noindex and changes no other indexability policy", () => {
    expect(isNoindexPath("/nurses")).toBe(true); expect(isNoindexPath("/nurses/home-health")).toBe(false);
    expect(isNoindexPath("/how-it-works")).toBe(false); expect(isNoindexPath("/")).toBe(false);
    expect(ROUTE_META["/nurses"].description).toContain("Power Up Nursing, from $10/month");
  });
  it("applies nurses fallback styles without changing normal route preload behavior", () => {
    const routes = [{ pattern: "/nurses", files: ["/_app/Nurses-123.css"] }, { pattern: "/females", files: ["/_app/Females-123.css"] }];
    expect(injectRoutePreloads("<head></head>", "/nurses", routes)).toContain('rel="stylesheet"');
    expect(injectRoutePreloads("<head></head>", "/females", routes)).toContain('rel="preload" as="style"');
  });
  it("contains no forbidden punctuation in campaign public sources", () => {
    for (const p of ["shared/nurses-v15.ts", "client/src/pages/Nurses.tsx", "client/src/pages/nurses-v15.css", "client/src/pages/nurses-v15.controller.ts"]) expect(read(p)).not.toMatch(/[\u2013\u2014]/);
  });
  it("keeps the three restored reference cards unmistakably illustrative", () => {
    const cards = [...NURSES_V15_HTML.matchAll(/<article class="v13-review v14-sample"[\s\S]*?<\/article>/g)].map(m => m[0]);
    expect(cards).toHaveLength(3);
    for (const [i, name] of ["Melissa R.", "Daniel T.", "Alyssa M."].entries()) {
      expect(cards[i]).toContain('data-review-status="fictional-sample"');
      expect(cards[i]).toContain("Sample testimonial · not customer feedback");
      expect(cards[i]).toContain(name + "  (sample)");
      expect(cards[i]).toContain("Example rating");
      expect(cards[i]).toContain("AI-generated nurse portrait for a fictional testimonial sample");
      expect(cards[i]).toContain('/nurses-v15.20261207/illustrative-nurse-');
    }
    expect(NURSES_V15_HTML).toContain("Names, ratings and portraits are illustrative, not customer feedback.");
    expect(NURSES_V15_HTML).not.toContain("AggregateRating");
  });
});
