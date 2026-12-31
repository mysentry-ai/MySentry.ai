import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import health from "../../shared/website-20261230/health";
import panic from "../../shared/website-20261230/panic";
import fall from "../../shared/website-20261230/fall";
import crash from "../../shared/website-20261230/crash";
import females from "../../shared/website-20261230/females";
import ring from "../../shared/website-20261230/ring";
import features from "../../shared/website-20261230/features";
import { APPROVED_PAGE_HTML } from "../../shared/website-20261230/pages";
import { renderApprovedPage, BOUNDARIES } from "../../shared/website-20261230/template";

const trialSignupUrl = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";
const pages = [health, panic, fall, crash, females, ring, features];
const root = path.resolve(import.meta.dirname, "../..");
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

describe("approved website plan, phase two", () => {
  it("uses the exact approved headlines", () => {
    expect(health.headline).toBe("A critical reading should not wait for a phone call.");
    expect(panic.headline).toBe("Help, without making a call.");
    expect(fall.headline).toBe("What if you fall and can't get up?");
    expect(crash.headline).toBe("What if a crash leaves you unable to respond?");
    expect(females.headline).toBe("Out on your own. Not without backup.");
    expect(ring.headline).toBe("Ring protects your home. Who protects your family?");
  });
  it("renders each complete shared story in initial HTML and React", () => {
    for (const page of pages) {
      const html = renderApprovedPage(page);
      expect(APPROVED_PAGE_HTML[page.path]).toBe(html);
      expect(text(html).split(" ").length, page.path).toBeGreaterThan(300);
      expect(BOUNDARIES).toBe("");
      expect(html).not.toContain("Important service information");
      expect(html).not.toContain(String.fromCharCode(0x2014));
      for (const section of page.sections) expect(html).toContain(`id="${section.id}"`);
    }
  });
  it("preserves critical-reading steps without the removed wellness disclaimer", () => {
    const html = text(renderApprovedPage(health));
    for (const sentence of [
      "Start with your usual readings.",
      "A watch helps MySentry establish your usual resting heart-rate pattern.",
      "Check unusual changes.",
      "MySentry checks again when readings move far from your usual pattern.",
      "Critical readings can start an alert.",
      "If readings remain critical, an alert can start a safety check, notify trusted contacts and reach professional monitoring.",
    ]) expect(html).toContain(sentence);
    expect(html).not.toContain("wellness awareness, not diagnosis");
  });
  it("preserves the PANIC cancel window, safety check and supported watch facts", () => {
    expect(text(renderApprovedPage(panic))).toContain("You have 10 seconds to cancel an accidental in-app alarm.");
    for (const page of [fall, crash]) {
      const html = text(renderApprovedPage(page));
      expect(html).toContain("Are you safe?");
      expect(html).toMatch(/Apple Watch Series 7 or newer,? with watchOS 11 or later/);
      expect(html).toContain("Samsung Galaxy Watch 6 or newer");
    }
  });
  it("keeps numbered processes and consistent primary actions", () => {
    for (const page of pages) {
      const html = renderApprovedPage(page);
      for (const n of [1, 2, 3]) expect(html, page.path).toContain(`class="gps-step-number">${n}</span>`);
      const actions = [...html.matchAll(/<a class="gps-button" href="([^"]+)">([^<]+)/g)];
      expect(actions.length, page.path).toBeGreaterThanOrEqual(3);
      for (const [, href, label] of actions) {
        expect(href).toBe(page.path === "/integrations/ring" ? "https://ring.com/appstore/mysentry?q=mysen" : trialSignupUrl);
        expect(label.trim()).toBe(page.path === "/integrations/ring" ? "Explore MySentry on the Ring App Store" : "Start Your 7-Day Free Trial");
      }
    }
  });
  it("holds missing exact assets without substitutions or broken media", () => {
    for (const page of pages) {
      const html = renderApprovedPage(page);
      expect(html).not.toContain('src=""');
      expect(html).not.toContain("mysentry-app-home-screen-panic.jpg");
      expect(html).not.toContain("/approved-plan-assets/");
      expect(html).not.toContain("fall-response-7s");
      expect(html).not.toContain("mysentry-crash-detection-app-illustration");
      expect(html).not.toContain("mysentry-automated-call-app-illustration");
      for (const [, src] of html.matchAll(/(?:src|poster)="(\/[^\"]+)"/g)) expect(fs.existsSync(path.join(root, "client/public", src)), src).toBe(true);
      if (page.path !== "/integrations/ring") expect(html).not.toContain("Ring $4.99/month per device is a separate Ring offer.");
    }
    expect(panic.heroImage).toBe("");
    expect(renderApprovedPage(panic)).toContain("approved-no-hero-art");
  });
  it("keeps all six core doors in their approved global order", () => {
    expect(features.sections.filter(s => ["critical-health", "family-gps", "panic", "fall", "crash", "monitoring"].includes(s.id)).map(s => s.id)).toEqual(["critical-health", "family-gps", "panic", "fall", "crash", "monitoring"]);
    expect(text(renderApprovedPage(features))).not.toContain("Critical Health Readings & Alerts is the primary entry point to MySentry.");
  });
});
