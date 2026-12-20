import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import postcss from "postcss";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { ROUTE_META } from "../shared/seo/route-meta";
import { isNoindexPath } from "../shared/seo/indexability";
import { injectRoutePreloads } from "./routePreloads";
const read = (file: string) => fs.readFileSync(path.resolve(file), "utf8");

describe("Supplied seniors V6 staging integration", () => {
  it("keeps all ten sections in supplied order, one H1 and the restored closing anchor", () => {
    const ids = [...SENIORS_V6_HTML.matchAll(/<section[^>]* id="([^"]+)"/g)].map(m => m[1]);
    expect(ids).toEqual(["hero", "daily", "response", "benefits", "ikarya", "health", "everyday-extras", "plans", "for-family", "getting-started"]);
    expect((SENIORS_V6_HTML.match(/<h1>/g) || [])).toHaveLength(1);
    expect(SENIORS_V6_HTML).toContain('Live on your own.<br/><em>Have backup.</em>');
    expect(SENIORS_V6_HTML).toContain('id="download"');
    expect(SENIORS_V6_HTML).toContain('09 / Getting started');
    expect((SENIORS_V6_HTML.match(/<details>/g) || [])).toHaveLength(11);
  });
  it("preserves the exact seven-second portrait native video and deferred loading", () => {
    expect(SENIORS_V6_HTML).toMatch(/<video[^>]* controls=""[^>]* height="720"[^>]* muted=""[^>]* playsinline=""[^>]* preload="none"[^>]* width="540"/);
    expect(SENIORS_V6_HTML).toContain("fall-response-7s.");
    expect(SENIORS_V6_HTML).not.toContain('autoplay=""');
    expect(SENIORS_V6_HTML).not.toContain("<iframe");
  });
  it("contains no nursing discounts, QR, sample feedback, diagnosis or guaranteed dispatch", () => {
    for (const token of ["Power Up Nursing", "5A4W8GB8", "$10", "$20", "testimonial", "AggregateRating", "Help is dispatched.", "data:image"]) expect(SENIORS_V6_HTML).not.toContain(token);
    expect(SENIORS_V6_HTML).toContain("Not every fall is detected.");
    expect(SENIORS_V6_HTML).toContain("Call 911 directly if you are able.");
    expect(SENIORS_V6_HTML).toContain("usual resting heart rate");
    expect(SENIORS_V6_HTML).toContain("If readings stay critical");
  });
  it("keeps the exact supplied store, booking, family and legal destinations", () => {
    for (const href of ["https://apps.apple.com/us/app/mysentry-safety-health/id6740518837", "https://play.google.com/store/apps/details?id=com.eagleeye.mysentry", "https://ring.com/appstore/mysentry?q=mysen", "https://mysentry.ai/contact", "https://mysentry.ai/pricing", "https://mysentry.ai/privacy", "https://mysentry.ai/terms"]) expect(SENIORS_V6_HTML).toContain('href="' + href + '"');
    expect((SENIORS_V6_HTML.match(/>Book Now</g) || [])).toHaveLength(1);
    expect(SENIORS_V6_HTML).toContain("Coming soon. Send a booking inquiry.");
    expect(SENIORS_V6_HTML).toContain("$15/month");
    expect(SENIORS_V6_HTML).toContain("Family $30/month");
  });
  it("uses fifteen distinct local binaries with immutable content hashes", () => {
    const files = [...new Set([...SENIORS_V6_HTML.matchAll(/(?:src|poster)="(\/[^"]+\.(?:webp|png|mp4))"/g)].map(m => m[1]))];
    expect(files).toHaveLength(15);
    for (const file of files) {
      const data = fs.readFileSync(path.resolve("client/public" + file));
      const hash = createHash("sha256").update(data).digest("hex");
      expect(path.basename(file)).toContain(hash.slice(0, 8));
    }
    expect(files.filter(f => f.endsWith(".webp"))).toHaveLength(13);
    expect(files.filter(f => f.endsWith(".png"))).toHaveLength(1);
    expect(files.filter(f => f.endsWith(".mp4"))).toHaveLength(1);
  });
  it("keeps existing Layout and complete lifecycle cleanup without disabling zoom", () => {
    const source = read("client/src/pages/Seniors.tsx");
    expect(source).toContain("<Layout>"); expect(source).not.toContain("<Navbar"); expect(source).not.toContain("<Footer");
    expect(source).toContain("return initializeSeniorsV6(root.current)");
    expect(source).toContain("viewport-fit=cover"); expect(source).not.toContain("maximum-scale");
    expect(SENIORS_V6_HTML).toContain('href="#senior-main"');
    expect(SENIORS_V6_HTML).toContain('id="senior-main" tabindex="-1"');
  });
  it("scopes every CSS selector and keyframe to the seniors page", () => {
    const tree = postcss.parse(read("client/src/pages/seniors-v6.css"));
    tree.walkRules((rule: any) => {
      let p = rule.parent; while (p) { if (p.type === "atrule" && p.name.endsWith("keyframes")) return; p = p.parent; }
      expect(rule.selectors.every((s: string) => s.startsWith(".seniors-v6")), rule.selector).toBe(true);
    });
    tree.walkAtRules((rule: any) => { if (rule.name.endsWith("keyframes")) expect(rule.params).toMatch(/^seniors-v6-/); });
  });
  it("preserves actual source timing overrides and non-carousel essential mobile cards", () => {
    const css = read("client/src/pages/seniors-v6.css");
    expect(css).toContain("animation:seniors-v6-float 5s");
    expect(css).toContain("animation:seniors-v6-orbit 17s");
    expect(css).toContain("animation-duration:30s");
    expect(css).toContain("animation-duration:9s");
    expect(css).toContain("aspect-ratio:3/4");
    expect(css).toContain("grid-template-columns:92px minmax(0,1fr)");
    expect(css).not.toContain("line-clamp");
    expect(css).toContain(".seniors-v6 .orbit{");
    expect(css).toContain("object-fit:cover");
    expect(css).not.toContain("object-fit:seniors-v6-");
    expect(css).toContain("min-height:58px!important");
  });
  it("uses source metadata and stages seniors noindex without changing unrelated policies", () => {
    expect(ROUTE_META["/seniors"].title).toBe("MySentry | Fall Detection & Personal Safety for Independent Living");
    expect(isNoindexPath("/seniors/")).toBe(true);
    expect(isNoindexPath("/families")).toBe(true); // Owner-approved Family V4 staging hold.
    expect(isNoindexPath("/how-it-works")).toBe(false);
    expect(isNoindexPath("/nurses")).toBe(true);
  });
  it("applies initial seniors CSS, retaining ordinary preload behavior on other pages", () => {
    const routes = [{ pattern: "/seniors", files: ["/_app/Seniors-123.css"] }, { pattern: "/females", files: ["/_app/Females-123.css"] }];
    expect(injectRoutePreloads("<head></head>", "/seniors", routes)).toContain('rel="stylesheet"');
    expect(injectRoutePreloads("<head></head>", "/females", routes)).toContain('rel="preload" as="style"');
  });
  it("contains no prohibited punctuation in campaign public code", () => {
    for (const file of ["shared/seniors-v6.ts", "client/src/pages/Seniors.tsx", "client/src/pages/seniors-v6.css", "client/src/pages/seniors-v6.controller.ts"]) expect(read(file)).not.toMatch(/[\u2013\u2014]/);
  });
});
