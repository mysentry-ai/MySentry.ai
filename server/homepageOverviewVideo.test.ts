import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const html = readFileSync(resolve(root, "client/public/mysentry-homepage-v14.html"), "utf8");
const overview = html.match(/<section class="section video-section" id="overview">[\s\S]*?<\/section>/)?.[0] ?? "";
const scriptPath = html.match(/src="(\/homepage-v14\.20261203\/overview-video\.[a-f0-9]+\.js)"/)?.[1] ?? "";
const cssPath = html.match(/href="(\/homepage-v14\.20261203\/overview-video\.[a-f0-9]+\.css)"/)?.[1] ?? "";
const script = scriptPath ? readFileSync(resolve(root, "client/public" + scriptPath), "utf8") : "";
const css = cssPath ? readFileSync(resolve(root, "client/public" + cssPath), "utf8") : "";

describe("Homepage YouTube overview", () => {
  it("replaces the temporary clip with a native accessible click-to-play control", () => {
    expect(overview).toContain('aria-label="Play MySentry overview video"');
    expect(overview).not.toMatch(/<video\b|<iframe\b|temporary-product-preview|PRODUCT OVERVIEW/);
  });
  it("removes the explanatory paragraph and retains the health-first heading", () => {
    expect(overview).not.toMatch(/<p\b|Discover how MySentry brings personal safety/);
    expect(overview).toContain("Health awareness. Safety for everyday life.");
  });
  it("uses the existing trial-dialog action with a clear CTA", () => {
    expect(overview).toContain('class="btn trial overview-trial" type="button">Start 7-Day Free Trial');
    expect(html).toContain('id="trialdialog"');
  });
  it("keeps a no-JavaScript fallback to the supplied video", () => {
    expect(overview).toContain('href="https://youtu.be/7eT5sQQgsm8?si=jPTX5EebcjfTI9bB"');
    expect(overview).toContain('rel="noopener noreferrer"');
  });
  it("loads the privacy-enhanced inline embed only in the click listener", () => {
    expect(script.indexOf("addEventListener('click'")).toBeLessThan(script.indexOf("document.createElement('iframe')"));
    expect(script).toContain("youtube-nocookie.com/embed/7eT5sQQgsm8?autoplay=1&playsinline=1&rel=0");
    expect(script).toContain("player.replaceChildren(frame)");
    expect(script).toContain("frame.focus()");
  });
  it("uses local lazy media, a stable aspect ratio and mobile-scoped layout", () => {
    const source = overview.match(/src="([^\"]+\.webp)"/)?.[1] ?? "";
    expect(existsSync(resolve(root, "client/public" + source))).toBe(true);
    expect(overview).toContain('loading="lazy"');
    expect(overview).toContain('width="960" height="540"');
    expect(css).toContain("aspect-ratio:16/9");
    expect(css).toContain("@media(max-width:760px)");
    expect(css).toContain("#overview .overview-trial{width:100%}");
    expect(css).not.toContain("#hero");
  });
});
