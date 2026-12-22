import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { yearEndOfferHtml } from "../shared/year-end-offer";
import { FAMILY_GPS_FEATURE_HTML, FAMILY_GPS_FAQS } from "../shared/family-gps";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
const read = (p: string) => readFileSync(p, "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
describe("Qasim December 22 hero corrections", () => {
  it("shares all exact crossed-out monthly and annual values with a monthly-only discount label", () => {
    const bar = yearEndOfferHtml();
    for (const p of [15,10,30,20,144,120,288,240]) expect(bar).toContain(`$${p}`);
    expect(bar).toContain("Monthly 33% off until December 31");
    expect(bar.match(/class="ye-deadline">([^<]+)/)?.[1]).toBe(" · Monthly 33% off until December 31");
    expect(bar).not.toMatch(/\$(96|192)\b/);
    expect((bar.match(/<del /g)||[]).length).toBe(4);
  });
  for (const [name, html] of [["home",home],["Family GPS",FAMILY_GPS_FEATURE_HTML],["Families",FAMILY_V4_HTML],["Seniors",SENIORS_V6_HTML],["Nurses",NURSES_V15_HTML],["How",HOW_IT_WORKS_V14_HTML]]) {
    it(`${name} has the single offer first in its hero and no GPS disclaimer`, () => {
      const hero=html.match(/<section class="(?:hero|gps-hero|service-hero)"[^>]*>([\s\S]*?)<\/section>/)![1];
      expect(hero.startsWith(yearEndOfferHtml())).toBe(true);
      expect((hero.match(/class="year-end-offer"/g)||[]).length).toBe(1);
      expect(hero).not.toContain('class="mysentry-pricing-offer');
      expect(html).not.toMatch(/Supplied MySentry app mockup|Layout may vary|Example details; addresses redacted/);
    });
  }
  it("keeps the eight KB FAQs and GPS emergency boundaries unchanged", () => {
    expect(FAMILY_GPS_FAQS).toHaveLength(8);
    expect(FAMILY_GPS_FEATURE_HTML).toContain("Zone crossings do not activate Panic, professional monitoring, emergency dispatch or Ring cameras");
    expect(FAMILY_GPS_FEATURE_HTML).toContain("shared automatically");
  });
  it("only supplies the new optional slot on the approved women and Ring pages", () => {
    for(const p of ["client/src/pages/Females.tsx","client/src/pages/integrations/RingIntegration.tsx"]) expect(read(p)).toContain("heroBanner={<YearEndOffer />}");
    expect(read("client/src/components/campaign/CampaignPage.tsx")).toContain('!heroBanner && <PricingOfferBanner');
  });
  it("keeps important laptop template overrides in the existing base layer", () => {
    const cssName = home.match(/year-end-hero\.20261222\.[a-f0-9]+\.css/)![0];
    const css = read(`client/public/${cssName}`);
    expect(css.match(/@layer base\{@media\(min-width:1101px\)/g)).toHaveLength(2);
    expect(css).toContain('.family-v4 #hero.hero h1{font-size:42px!important');
    expect(css).toContain('.seniors-v6 #hero.hero .hero-visual{height:350px!important');
    expect(css).toContain('.nurses-v15 #hero.hero .nurse-video-poster{height:290px!important');
  });
  it("preserves Dockerfile and the historical Ring announcement", () => {
    expect(createHash("sha256").update(read("Dockerfile")).digest("hex")).toBe("6b3f5e6288367846f8c214f1b60f656809f4570a4d4d01681ffaa64a4a27a0c4");
    expect(createHash("sha256").update(read("shared/seo/exact-ring-press-release.ts")).digest("hex")).toBe("4a044ac1ad7ec24eccdf68b6ff83fb321c5528a85872905da77f04ce3e4ce099");
  });
});
