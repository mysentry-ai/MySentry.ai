import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { v14MockupDefaults } from "./v14HomepageEditorPreview";
const read = (p: string) => fs.readFileSync(p, "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const section = (h: string) => h.match(/<section class="family-gps"[\s\S]*?<\/section>/)?.[0] ?? "";
describe("Evidence-bounded Family GPS visual sections", () => {
  for (const [name, html] of [["homepage", home], ["Families", FAMILY_V4_HTML]]) {
    it(`${name} has one visual GPS section in exact problem/empathy/answer/change/end-result order`, () => {
      expect((html.match(/data-family-gps=/g) || []).length).toBe(1);
      expect([...section(html).matchAll(/data-peace="([^"]+)"/g)].map(m => m[1])).toEqual(["problem", "empathy", "answer", "change", "end-result"]);
      for (const t of ["Did they get there?", "MySentry Family GPS", "Product UI illustration, not an app screenshot", "chooses whether to share", "Home, school or work", "arrival and departure", "critical health", "Panic", "fall and crash", "included in all paid plans", "6 people total", "Place alerts do not trigger emergency dispatch"]) expect(section(html)).toContain(t);
      expect((section(html).match(/class="fgps-step"/g) || []).length).toBe(3);
      expect(section(html)).not.toMatch(/[\u2013\u2014]|guaranteed response|continuous real-time|parental controls|location history/i);
    });
    it(`${name} uses local, dimensioned visual assets and valid local CTAs`, () => {
      for (const m of section(html).matchAll(/<img[^>]*src="([^"]+)"[^>]*>/g)) {
        expect(m[1]).toMatch(/^\//); expect(fs.existsSync("client/public" + m[1])).toBe(true);
        expect(m[0]).toMatch(/width="\d+"/); expect(m[0]).toMatch(/height="\d+"/);
        expect(m[0]).toContain('loading="lazy"');
      }
      expect(section(html)).toMatch(/href="\/(families#benefits|download)"/);
    });
  }
  it("keeps health first and moves, rather than duplicates, the previous GPS blocks", () => {
    expect(home.indexOf('id="hero"')).toBeLessThan(home.indexOf('data-family-gps="home"'));
    expect(home.indexOf('data-family-gps="home"')).toBeLessThan(home.indexOf('id="who"'));
    expect(FAMILY_V4_HTML.indexOf('id="health"')).toBeLessThan(FAMILY_V4_HTML.indexOf('data-family-gps="detailed"'));
    expect(FAMILY_V4_HTML.indexOf('data-family-gps="detailed"')).toBeLessThan(FAMILY_V4_HTML.indexOf('id="everyday-extras"'));
    expect(home).not.toContain("Manage assigned family members with parental controls");
    expect(FAMILY_V4_HTML).not.toContain("shared automatically when assigned");
    expect(Object.keys(v14MockupDefaults(home))).toHaveLength(13);
  });
  it("styles initial and hydrated GPS content without dependencies or motion requirements", () => {
    expect(home).toContain('/family-gps.20261220.0c163d0c4f5c.css');
    expect(read('client/src/pages/family-v4.css')).toContain('@import url("/family-gps.20261220.0c163d0c4f5c.css")');
    const css=read('client/public/family-gps.20261220.0c163d0c4f5c.css');
    for (const t of ['.family-gps','@media(max-width:700px)','scroll-snap-type:x mandatory','prefers-reduced-motion','focus-visible']) expect(css).toContain(t);
  });
  it("keeps the navy result paragraph white despite page-wide paragraph rules, with no layout changes", () => {
    const corrected = read('client/public/family-gps.20261220.0c163d0c4f5c.css');
    const previous = read('client/public/family-gps.20261220.css');
    expect(corrected).toContain('.family-gps .fgps-result p{color:#fff!important;');
    expect(corrected.replace('.family-gps .fgps-result p{color:#fff!important;', '.family-gps .fgps-result p{color:#e5f1f6;')).toBe(previous);
  });
  it("preserves the historical Ring announcement byte-for-byte", () => {
    expect(createHash('sha256').update(read('shared/seo/exact-ring-press-release.ts')).digest('hex')).toBe('4a044ac1ad7ec24eccdf68b6ff83fb321c5528a85872905da77f04ce3e4ce099');
  });
});
