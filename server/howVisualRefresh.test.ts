import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { describe, expect, it } from "vitest";
import { HOW_IT_WORKS_V14_HTML as html } from "../shared/how-it-works-v14";

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const desktop = read("client/src/pages/how-it-works-v14.css");
const mobile = read("client/src/pages/how-it-works-mobile.css");
const section = (id: string) => html.match(new RegExp(`<section\\b[^>]*id="${id}"[^>]*>[\\s\\S]*?<\\/section>`))![0];
const overview = section("overview");
const setup = section("setup");

// Current authorization covers content/design changes. Historical byte and copy
// fingerprints remain in their original tests and are deliberately not rewritten.
describe("December 20 How It Works visual-first refresh", () => {
  it("preserves all nine section IDs and interactive anchors without a second shell", () => {
    expect([...html.matchAll(/<section\b[^>]*id="([^"]+)"/g)].map(match => match[1])).toEqual([
      "overview", "activation", "escalation", "information", "monitoring", "devices", "ecosystem", "reviews", "setup",
    ]);
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(ids.length).toBe(new Set(ids).size);
    for (const id of ["triggers", "info-track", "device-track", "eco-track", "sim", "prompt", "trialdialog"]) {
      expect(ids).toContain(id);
    }
    expect(html).not.toMatch(/<(?:header|footer|script|style)\b|\son\w+=/i);
  });

  it("puts three setting-specific problems and empathy before the product answer", () => {
    expect(overview).toContain("Your health first.");
    const problemStart = overview.indexOf('class="hiw-problem-grid"');
    const solutionStart = overview.indexOf('class="wrap hero-layout"');
    expect(problemStart).toBeGreaterThan(0);
    expect(problemStart).toBeLessThan(solutionStart);
    const problems = overview.slice(problemStart, solutionStart);
    expect(problems.match(/<article\b/g)).toHaveLength(3);
    expect(problems.match(/<img\b/g)).toHaveLength(3);
    for (const label of ["AT HOME", "ON A SOLO VISIT", "ON THE ROAD"]) expect(problems).toContain(label);
    expect(overview.indexOf("You want to keep living your life")).toBeLessThan(solutionStart);
    expect(overview).toContain("supported critical health readings");
  });

  it("reuses local faces and family emotion imagery with explicit illustration labels", () => {
    expect(overview).toContain("Illustrative family photo");
    expect(overview).toContain('class="avatar-stack hiw-contact-faces"');
    expect(overview).not.toContain("<span>JM</span>");
    const images = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
    for (const image of images) {
      expect(image).toMatch(/\balt="[^"]+"/);
      expect(image).toMatch(/\bwidth="\d+"/);
      expect(image).toMatch(/\bheight="\d+"/);
      const src = image.match(/\bsrc="([^"]+)"/)![1];
      if (src.startsWith("/")) expect(existsSync(path.join(root, "client/public", src)), src).toBe(true);
    }
  });

  it("labels the prominent phone and simulated safety check as product UI illustrations", () => {
    expect(overview).toContain('class="hiw-visual-label">Product UI illustration</p>');
    expect(overview).toContain('alt="Product UI illustration of MySentry phone and watch Panic Alarm screens"');
    expect(section("escalation")).toContain('class="hiw-visual-label hiw-visual-label-light">Product UI illustration</p>');
    expect(desktop).toContain("max-height: 330px");
  });

  it("offers the traceable official general explainer with a thumbnail and accessible play link", () => {
    // This video ID and thumbnail were already used in HomepageExperience.tsx.
    const source = read("client/src/components/homepage/HomepageExperience.tsx");
    expect(source).toContain("7eT5sQQgsm8");
    expect(overview).toContain('href="https://www.youtube.com/watch?v=7eT5sQQgsm8"');
    expect(overview).toContain('src="https://i.ytimg.com/vi/7eT5sQQgsm8/hqdefault.jpg"');
    expect(overview).toContain("Watch the MySentry explainer on YouTube, opens in a new tab");
    expect(overview).toContain("Not a customer testimonial.");
    expect(overview).toContain('rel="noopener noreferrer"');
    expect(html).not.toMatch(/<iframe\b|<video\b|autoplay[=\s]|drive\.google|linkedin\.com/i);
  });

  it("keeps three visible setup actions with numbered icons and an early jump link", () => {
    expect(overview).toContain('href="#setup"');
    expect(setup.match(/class="setup-step reveal"/g)).toHaveLength(3);
    expect(setup.match(/class="hiw-step-icon"/g)).toHaveLength(3);
    for (const label of ["<span>01</span>", "<span>02</span>", "<span>03</span>", "Get the app.", "Add your people.", "Make it yours."]) {
      expect(setup).toContain(label);
    }
    expect(setup).toContain("up to five emergency contacts");
    expect(setup).not.toContain("<details class=\"setup");
  });

  it("keeps regular pricing, separate Ring offer, monitoring inclusion and coming-soon status", () => {
    for (const copy of ["Individual $15/month or $144/year", "Family $30/month or $288/year", "up to 5 loved ones, 6 people total", "Ring $4.99/month per device", "7-day free trial, cancel anytime"]) {
      expect(setup).toContain(copy);
    }
    expect(section("monitoring")).toContain("24/7 professional monitoring is included in all paid plans");
    expect(section("devices")).toContain("Oura Ring is coming soon");
    expect(section("devices")).toContain("Ikarya Watch is coming soon");
  });

  it("places device and emergency limits beside the answer and preserves full service terms", () => {
    for (const copy of ["permissions and a connection", "Wellness readings are not a diagnosis", "Detection and emergency response are not guaranteed", "consent-based Family GPS"]) {
      expect(overview).toContain(copy);
    }
    for (const copy of ["not continuous surveillance", "does not replace emergency services or medical advice", "Emergency response and arrival are not guaranteed", "Call 911 directly"]) {
      expect(setup).toContain(copy);
    }
    expect(html).not.toMatch(/[\u2013\u2014]|guaranteed help|continuous tracking|geofence emergency dispatch/i);
  });

  it("keeps all CSS page-scoped and mobile additions gated to small screens", () => {
    for (const [name, css] of [["desktop", desktop], ["mobile", mobile]]) {
      const ast = postcss.parse(css);
      ast.walkRules(rule => {
        if (rule.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return;
        for (const selector of rule.selectors) expect(selector, `${name}: ${selector}`).toMatch(/^\.hiw-v14(?:$|[\s.:#\[>+~])/);
        if (name !== "mobile") return;
        let parent = rule.parent;
        let gated = false;
        while (parent) {
          if (parent.type === "atrule" && parent.name === "media" && /max-width:\s*(?:760|980)px/.test(parent.params)) gated = true;
          parent = parent.parent;
        }
        expect(gated, rule.selector).toBe(true);
      });
    }
    expect(desktop).toContain("prefers-reduced-motion");
    expect(mobile).toContain(".hiw-v14 .hiw-problem-grid { grid-template-columns: minmax(0, 1fr)");
    expect(mobile).not.toMatch(/overflow-x:\s*(?:hidden|clip)|@import/);
  });
});
