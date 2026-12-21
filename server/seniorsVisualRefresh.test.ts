import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";

const html = SENIORS_V6_HTML;
const css = fs.readFileSync("client/src/pages/seniors-v6.css", "utf8");
const section = (id: string) => html.match(new RegExp(`<section[^>]* id="${id}"[\\s\\S]*?<\\/section>`))?.[0] ?? "";

describe("Seniors evidence-bounded visual refresh", () => {
  it("places three illustrated daily concerns before the health-first answer", () => {
    const concerns = section("senior-concerns");
    expect((concerns.match(/class="concern-card"/g) || [])).toHaveLength(3);
    expect((concerns.match(/<img /g) || [])).toHaveLength(3);
    for (const text of ["At home", "In another room", "For family", "Feeling unwell", "phone is out of reach", "plan between calls"]) {
      expect(concerns).toContain(text);
    }
    expect(html.indexOf('id="hero"')).toBeLessThan(html.indexOf('id="senior-concerns"'));
    expect(html.indexOf('id="senior-concerns"')).toBeLessThan(html.indexOf('id="health"'));
    expect(html.indexOf('id="health"')).toBeLessThan(html.indexOf('id="daily"'));
    expect([...html.matchAll(/data-peace="([^"]+)"/g)].map(m => m[1]))
      .toEqual(["problem", "empathy", "answer", "change", "end-result"]);
  });

  it("keeps the local human hero and prominently labels supplied product visuals", () => {
    const hero = section("hero");
    expect(hero).toContain("hero-independent-senior.8fcacef02d8e.webp");
    expect(hero).toContain('class="hero-watch hero-app"');
    expect(hero).toContain("mysentry-wellness-monitoring-interface-0f562b90.webp");
    expect(hero).toContain("Supplied product mockup");
    expect(section("health")).toContain("Supplied product mockup. Illustrative readings.");
    expect(css).toContain(".seniors-v6 .hero-watch.hero-app");
    expect(css).toContain("object-fit:contain");
    expect(hero).toContain('href="#getting-started"');
  });

  it("makes the existing 1-2-3 setup actionable and visually cued", () => {
    const setup = section("getting-started");
    expect(setup).toContain('aria-label="Three steps to get and use MySentry"');
    expect([...setup.matchAll(/class="num">(\d)<\/span>/g)].map(m => m[1])).toEqual(["1", "2", "3"]);
    expect((setup.match(/class="setup-icon"/g) || [])).toHaveLength(3);
    expect((setup.match(/role="listitem"/g) || [])).toHaveLength(3);
    for (const text of ["Get the app.", "Choose your people.", "Check your setup.", "Download MySentry", "permissions", "charged and connected"]) {
      expect(setup).toContain(text);
    }
  });

  it("provides traceable explainer and local clip play links, without controller-triggered playback", () => {
    const response = section("response");
    expect(response).toContain('href="https://www.youtube.com/watch?v=7eT5sQQgsm8"');
    expect(response).toContain('src="https://i.ytimg.com/vi/7eT5sQQgsm8/hqdefault.jpg"');
    expect(response).toContain("General MySentry product overview on YouTube");
    expect(response).toContain('href="/seniors-v6/fall-response-7s.348e027a7f24.mp4"');
    expect(response).toContain("Supplied MySentry fall-alert illustration");
    expect(response).toContain("fall-response-poster.0d7d0961cfa1.png");
    expect(response).toContain('rel="noopener noreferrer"');
    expect(html).not.toMatch(/<video\b|<iframe\b|\bautoplay\b/i);
    expect(html).not.toMatch(/testimonial|drive\.google|linkedin\.com/i);
  });

  it("uses existing, dimensioned local image assets and preserves trial actions", () => {
    for (const match of html.matchAll(/<img\b[^>]*>/g)) {
      expect(match[0]).toMatch(/alt="[^"]+"/);
      expect(match[0]).toMatch(/width="\d+"/);
      expect(match[0]).toMatch(/height="\d+"/);
      const src = match[0].match(/src="([^"]+)"/)?.[1];
      expect(src).toBeTruthy();
      if (src?.startsWith("/")) expect(fs.existsSync(path.resolve("client/public" + src)), src).toBe(true);
    }
    for (const id of ["senior-main", "download", "download-dialog", "dialog-title", "sticky"]) {
      expect((html.match(new RegExp(`id="${id}"`, "g")) || [])).toHaveLength(1);
    }
    expect(html).toContain('data-download=""');
    expect(html).toContain('href="#senior-main"');
    expect((html.match(/<h1>/g) || [])).toHaveLength(1);
  });

  it("preserves current pricing and high-stakes safety and consent limits", () => {
    for (const text of [
      "Individual $15/month or $144/year", "Family $30/month or $288/year",
      "$144/year", "$288/year", "You plus up to 5 loved ones, 6 people total",
      "7-day free trial. Cancel anytime.", "24/7 professional monitoring is included in all paid plans.",
      "$4.99/month per device", "Coming soon. Send a booking inquiry.",
      "For wellness awareness, not diagnosis.", "Not every fall is detected.",
      "Alerts, contact and emergency response are not guaranteed.",
      "You control everyday sharing.", "Place alerts do not trigger emergency dispatch.",
      "MySentry does not replace emergency services or medical advice.",
    ]) expect(html).toContain(text);
    expect(html).not.toMatch(/[\u2013\u2014]/);
    expect(css).not.toMatch(/[\u2013\u2014]/);
  });

  it("keeps every style scoped, original motion and reduced-motion support", () => {
    postcss.parse(css).walkRules(rule => {
      for (let parent = rule.parent; parent; parent = parent.parent) {
        if (parent.type === "atrule" && parent.name.endsWith("keyframes")) return;
      }
      expect(rule.selectors.every(s => s.startsWith(".seniors-v6")), rule.selector).toBe(true);
    });
    for (const text of ["Proxima Nova", "seniors-v6-float", "seniors-v6-orbit", "prefers-reduced-motion", "focus-visible", "@media(max-width:760px)"]) {
      expect(css).toContain(text);
    }
    expect(css).not.toContain("line-clamp");
  });
});
