import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { FAMILY_GPS_FEATURE_HTML, FAMILY_GPS_FAQS, FAMILY_GPS_ASSETS } from "../shared/family-gps";
import { ROUTE_META } from "../shared/seo/route-meta";
import { renderSeoHtml } from "./seo/render-seo-html";
import { resolveMeta } from "./seo/resolve-meta";
const read = (p:string) => readFileSync(p,"utf8");
describe("Family GPS dedicated page", () => {
  it("registers an indexable, unique feature route and sitemap URL", async () => {
    const meta=await resolveMeta("/features/family-gps","https://mysentry.ai");
    expect(meta.found).toBe(true); expect(meta.robots).toBe("index,follow");
    expect(ROUTE_META["/features/family-gps"].title).toContain("Family GPS");
    expect(read("client/src/App.tsx")).toContain('<Route path="/features/family-gps" component={FamilyGps} />');
    expect(read("server/sitemaps.ts")).toContain('url: "/features/family-gps"');
  });
  it("delivers the complete same initial content and FAQ schema", async () => {
    const meta=await resolveMeta("/features/family-gps","https://mysentry.ai");
    const html=renderSeoHtml('<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>',meta);
    expect(html).toContain('data-family-gps-page'); expect(html).toContain('id="gps-setup"');
    expect(html).toContain('"@type":"FAQPage"'); expect(html).toContain('rel="canonical" href="https://mysentry.ai/features/family-gps"');
    expect(html).toContain('id="gps-pricing"'); expect(html).toContain("Does my child need to approve each zone?");
  });
  it("uses provided local, dimensioned real app screens without disclaimer captions", () => {
    for (const m of FAMILY_GPS_FEATURE_HTML.matchAll(/<img\b[^>]*>/g)) {
      expect(m[0]).toMatch(/width="\d+"/); expect(m[0]).toMatch(/height="\d+"/); expect(m[0]).toMatch(/alt=".+?"/);
      const src=m[0].match(/src="([^"]+)"/)![1]; expect(src).toMatch(/^\//); expect(existsSync('client/public'+src)).toBe(true);
    }
    for (const pair of Object.values(FAMILY_GPS_ASSETS)) for (const src of pair) expect(existsSync('client/public'+src)).toBe(true);
    expect(FAMILY_GPS_FEATURE_HTML).toContain("MySentry Family GPS app screen");
    expect(FAMILY_GPS_FEATURE_HTML).not.toMatch(/mockup|<figcaption|Layout may vary|Example details|addresses redacted/i);
    expect(FAMILY_GPS_FEATURE_HTML).not.toMatch(/real customer|captured production|Product UI illustration|family-gps-map-illustration/);
  });
  it("keeps Admin-only zones, automatic child sharing and no GPS emergency activation", () => {
    const text=FAMILY_GPS_FAQS.map(f=>f.answer).join(' ');
    for (const term of ["Only the Family Admin", "shared automatically", "No separate in-app", "whole zone", "no crossing alerts", "no initial arrival alert", "most recently reported", "not guaranteed", "do not automatically trigger Panic Alarm", "does not integrate with Ring", "not SMS or email", "Do Not Disturb", "does not automatically assign"]) {
      if(term==="no initial arrival alert") expect(text).toContain("does not generate an initial arrival alert"); else expect(text).toContain(term);
    }
    expect(FAMILY_GPS_FEATURE_HTML).not.toMatch(/[\u2013\u2014]|50.*2,000|maximum 20 zones|30-day history|15-minute|movement trail|route playback/);
  });
  it("reuses current monthly plans and correct annual savings without changing billing", () => {
    for (const price of [15,30,144,288]) expect(FAMILY_GPS_FEATURE_HTML).toContain(`$${price}`);
    expect(FAMILY_GPS_FEATURE_HTML).toMatch(/save 20% with annual billing/i);
    expect(FAMILY_GPS_FEATURE_HTML).not.toMatch(/33%|until December 31|\$(?:10|20|120|240)\b/);
    expect(FAMILY_GPS_FEATURE_HTML).not.toMatch(/<del\b[^>]*>\$(?:15|30)<\/del>/);
    expect(FAMILY_GPS_FEATURE_HTML).toContain("6 people total"); expect(FAMILY_GPS_FEATURE_HTML).toContain("all paid plans");
    expect(FAMILY_GPS_FEATURE_HTML).toContain("7-Day Free Trial"); expect(FAMILY_GPS_FEATURE_HTML).toContain("Ring $4.99/month per device is a separate Ring offer");
    expect(FAMILY_GPS_FEATURE_HTML).not.toMatch(/\$(?:96|192)\b/);
  });
  it("links every requested campaign to the new route without revising legal or historical content", () => {
    for (const p of ["shared/family-v4.ts","shared/seniors-v6.ts","shared/nurses-v15.ts","shared/how-it-works-v14.ts","client/src/pages/Females.tsx","client/src/pages/integrations/RingIntegration.tsx","client/src/pages/Pricing.tsx","shared/public-feature-catalog.ts"]) expect(read(p)).toContain("/features/family-gps");
  });
});
