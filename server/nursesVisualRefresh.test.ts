import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { NURSES_V15_HTML as html } from "../shared/nurses-v15";

const require = createRequire(import.meta.url);
const postcss = require("postcss");
const css = readFileSync("client/src/pages/nurses-v15.css", "utf8");
const controller = readFileSync("client/src/pages/nurses-v15.controller.ts", "utf8");
const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("nurses visual refresh", () => {
  it("keeps the nurse hero and the exact PEACE narrative order", () => {
    expect(text).toContain("Who protects the nurse? You protect everyone else.");
    expect([...html.matchAll(/data-peace="([^"]+)"/g)].map(match => match[1])).toEqual([
      "problem", "empathy", "answer", "change", "end-result",
    ]);
    expect(html.indexOf('id="features"')).toBeLessThan(html.indexOf('id="response"'));
    expect((html.match(/<h1>/g) || []).length).toBe(1);
  });

  it("makes a supplied nurse video prominent without claiming a genuine review", () => {
    const hero = html.slice(html.indexOf('id="hero"'), html.indexOf("</section>"));
    expect(hero).toContain('class="nurse-video-poster"');
    expect(hero).toContain('href="https://www.youtube.com/shorts/nTBM6C-vT5U"');
    expect(hero).toContain("aria-label=");
    expect(hero).toContain('aria-describedby="hero-video-note"');
    expect(hero).toContain("not a verified testimonial");
    expect(hero).toContain("not a video still");
    expect(html).toContain('data-video="vQEPTA4Dm5U"');
    expect(html).not.toMatch(/CUSTOMER REVIEW|App Store overall:|★★★★★|Timmy L Brookshire|fictional-sample/);
    expect(html).not.toMatch(/<iframe|i\.ytimg\.com|youtube-nocookie\.com/);
  });

  it("defers the player until a trusted click and never autoplays", () => {
    expect(controller).toContain("!event.isTrusted");
    expect(controller).toContain("dialog.showModal()");
    expect(controller).toContain("?autoplay=0&playsinline=1&rel=0");
    expect(controller).not.toContain("autoplay=1");
    expect(controller).not.toContain("iframe.allow = 'autoplay;");
    expect(controller).toContain("invoker.focus({ preventScroll: true })");
    expect(controller).toContain("videoIframe.remove()");
  });

  it("uses three visible product-image steps and source-local visual assets", () => {
    const steps = html.match(/<ol[^>]+class="nurse-how-grid"[\s\S]*?<\/ol>/)?.[0] || "";
    expect((steps.match(/class="nurse-how-card"/g) || []).length).toBe(3);
    expect((steps.match(/class="nurse-step-number"/g) || []).length).toBe(3);
    expect((steps.match(/<img/g) || []).length).toBe(3);
    for (const match of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
      expect(match[1]).toMatch(/^\//);
      expect(existsSync(`client/public${match[1]}`), match[1]).toBe(true);
    }
    expect(css).toContain(".nurses-v15 .nurse-how-grid");
    expect(css).toContain(".nurses-v15 .nurse-video-poster:focus-visible");
    expect(css).toContain(".nurses-v15 .nurse-step-art img");
    const tree = postcss.parse(css);
    let hasStackedMobileSteps = false;
    tree.walkRules((rule: any) => {
      let parent = rule.parent;
      while (parent) {
        if (parent.type === "atrule" && parent.name.endsWith("keyframes")) return;
        if (parent.type === "atrule" && parent.name === "media" && parent.params.includes("max-width:760px") &&
            rule.selector === ".nurses-v15 .nurse-how-grid") hasStackedMobileSteps = true;
        parent = parent.parent;
      }
      expect(rule.selectors.every((selector: string) => selector.startsWith(".nurses-v15")), rule.selector).toBe(true);
    });
    expect(hasStackedMobileSteps).toBe(true);
  });

  it("preserves regular plans, trial terms, and health and safety limitations", () => {
    for (const term of ["$15/month or $144/year", "$30/month or $288/year", "6 people total", "7-day free trial", "included in all paid plans"]) {
      expect(text).toContain(term);
    }
    expect(text).toContain("you plus up to 5 loved ones");
    expect(html).toContain('href="/download"');
    expect(text).toMatch(/supported devices/i);
    expect(text).toContain("connectivity");
    expect(text).toContain("permissions");
    expect(text).toContain("not diagnosis");
    expect(text).toContain("Detection and alert delivery are not guaranteed");
    expect(text).toContain("does not replace emergency services or medical advice");
    expect(text).toContain("not for monitoring patients");
    expect(text).toContain("employer’s safety and privacy rules");
    expect([html, css, controller].join("\n")).not.toMatch(/[\u2013\u2014]/);
  });
});
