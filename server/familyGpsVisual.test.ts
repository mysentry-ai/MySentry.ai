import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { v14MockupDefaults } from "./v14HomepageEditorPreview";
const read = (p: string) => fs.readFileSync(p, "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const section = (h: string) => h.match(/<section class="family-gps"[\s\S]*?<\/section>/)?.[0] ?? "";
const cssPath = home.match(/href="(\/family-gps\.20261222\.[a-f0-9]+\.css)"/)![1];
describe("KB-bounded Family GPS real app screen sections", () => {
  for (const [name, html] of [["homepage", home], ["Families", FAMILY_V4_HTML]]) {
    it(`${name} has one visual GPS section in problem/empathy/answer/change/end-result order`, () => {
      expect((html.match(/data-family-gps=/g) || []).length).toBe(1);
      expect([...section(html).matchAll(/data-peace="([^"]+)"/g)].map(m => m[1])).toEqual(["problem", "empathy", "answer", "change", "end-result"]);
      for (const t of ["Did they get there?", "MySentry Family GPS", "Family Admin", "shared automatically", "phone permissions", "Arrival, Departure or Both", "detected arrivals and departures", "critical health", "Panic", "fall and crash", "included in all paid plans", "6 people total", "Place alerts do not trigger emergency dispatch, Panic Alarm or professional monitoring"]) expect(section(html)).toContain(t);
      expect(section(html)).not.toMatch(/<figcaption|Supplied MySentry app mockup|addresses redacted|Layout may vary|example details/i);
      expect((section(html).match(/class="fgps-step"/g) || []).length).toBe(3);
      expect(section(html)).not.toMatch(/[\u2013\u2014]|guaranteed response|continuous real-time|parental controls|location history|chooses whether to share|Product UI illustration/i);
    });
    it(`${name} uses local, dimensioned visual assets and the dedicated page CTA`, () => {
      for (const m of section(html).matchAll(/<img[^>]*src="([^"]+)"[^>]*>/g)) {
        expect(m[1]).toMatch(/^\//); expect(fs.existsSync("client/public" + m[1])).toBe(true);
        expect(m[0]).toMatch(/width="\d+"/); expect(m[0]).toMatch(/height="\d+"/);
        expect(m[0]).toContain('loading="lazy"'); expect(m[0]).toContain('alt="');
      }
      expect(section(html)).toContain('href="/features/family-gps"');
      expect(section(html)).toContain('srcset="/family-gps-homezone-480.');
    });
  }
  it("keeps health first, preserves the benefits anchor and all 13 native homepage editor keys", () => {
    expect(home.indexOf('id="hero"')).toBeLessThan(home.indexOf('data-family-gps="home"'));
    expect(home.indexOf('data-family-gps="home"')).toBeLessThan(home.indexOf('id="who"'));
    expect(FAMILY_V4_HTML.indexOf('id="health"')).toBeLessThan(FAMILY_V4_HTML.indexOf('data-family-gps="detailed"'));
    expect(FAMILY_V4_HTML.indexOf('data-family-gps="detailed"')).toBeLessThan(FAMILY_V4_HTML.indexOf('id="everyday-extras"'));
    expect(FAMILY_V4_HTML).toContain('id="benefits"');
    expect(Object.keys(v14MockupDefaults(home))).toHaveLength(13);
    expect(home).not.toContain('/family-gps-map-illustration.');
  });
  it("styles initial and hydrated content with readable mockups, mobile swipe and reduced-motion support", () => {
    expect(read('client/src/pages/family-v4.css')).toContain(`@import url("${cssPath}")`);
    const css=read('client/public'+cssPath);
    for (const t of ['.family-gps','@media(max-width:700px)','scroll-snap-type:x mandatory','prefers-reduced-motion','focus-visible','width:88%!important','.family-gps .fgps-result p{color:#fff!important']) expect(css).toContain(t);
  });
  it("retains the prior contrast-only asset unchanged for rollback", () => {
    const corrected = read('client/public/family-gps.20261220.0c163d0c4f5c.css');
    const previous = read('client/public/family-gps.20261220.css');
    expect(corrected.replace('.family-gps .fgps-result p{color:#fff!important;', '.family-gps .fgps-result p{color:#e5f1f6;')).toBe(previous);
  });
  it("preserves the historical Ring announcement byte-for-byte", () => {
    expect(createHash('sha256').update(read('shared/seo/exact-ring-press-release.ts')).digest('hex')).toBe('4a044ac1ad7ec24eccdf68b6ff83fb321c5528a85872905da77f04ce3e4ce099');
  });
});
