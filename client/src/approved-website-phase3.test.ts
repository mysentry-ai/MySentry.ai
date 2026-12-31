import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import pricing from "../../shared/website-20261230/pricing";
import { APPROVED_PAGE_HTML } from "../../shared/website-20261230/pages";
import { BOUNDARIES, renderApprovedPage } from "../../shared/website-20261230/template";
import { FAMILY_V4_HTML } from "../../shared/family-v4";
import { FAMILY_GPS_ASSETS, FAMILY_GPS_FEATURE_HTML, familyGpsTeaser } from "../../shared/family-gps";
import { HOW_IT_WORKS_V14_HTML } from "../../shared/how-it-works-v14";
import { SENIORS_V6_HTML } from "../../shared/seniors-v6";
import { NURSES_V15_HTML } from "../../shared/nurses-v15";
import { yearEndOfferHtml } from "../../shared/year-end-offer";
import { SMART_GET_HTML } from "../../server/smartGet";
import { renderSeoHtml } from "../../server/seo/render-seo-html";
import { resolveMeta } from "../../server/seo/resolve-meta";
import {
  PUBLIC_HEADER_HTML,
  PUBLIC_BANNER_HTML,
  PUBLIC_FOOTER_HTML,
} from "./components/public-shell/publicShellMarkup";

const root = path.resolve(import.meta.dirname, "../..");
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const trialSignupUrl = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";
const trial = "Start Your 7-Day Free Trial";
const trialTerms = "Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.";
const exactBanner = "Start the new year with a safety plan for your people. Keep your family connected with health awareness, safety alerts and a plan for help.";
const monitoringCopy = "A monitoring professional at Rapid Response Monitoring reviews details and helps coordinate emergency assistance when appropriate.";
const wellnessScreen = "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp";

function text(html: string): string {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function section(html: string, id: string): string {
  const match = html.match(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?<\\/section>`));
  expect(match, `section ${id} exists`).not.toBeNull();
  return match![0];
}

function trialActions(html: string): { href: string; label: string }[] {
  // Designated pricing-card anchors retain their original URLs, even with trial labels.
  const nonPricingHtml = html.replace(/<article\b([^>]*)>[\s\S]*?<\/article>/g, (article: string, attributes: string) => {
    const classes = attributes.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? [];
    return classes.includes("price-card") || classes.includes("plan") ? "" : article;
  });
  return [...nonPricingHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
    .filter(([, , body]) => /Start (?:Your )?7-Day Free Trial/.test(body))
    .map(([, attributes, body]) => ({
      href: attributes.match(/\bhref="([^"]+)"/)?.[1] ?? "",
      label: text(body.replace(/<span\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, "")),
    }));
}

function assertTrialActions(html: string, minimum: number): void {
  const actions = trialActions(html);
  expect(actions.length).toBeGreaterThanOrEqual(minimum);
  for (const action of actions) expect(action).toEqual({ href: trialSignupUrl, label: trial });
}

function assertLocalMedia(html: string): void {
  expect(html).not.toMatch(/(?:src|poster)=""/);
  for (const [, src] of html.matchAll(/(?:src|poster)="(\/[^"?#]+)(?:[?#][^"]*)?"/g)) {
    expect(fs.existsSync(path.join(root, "client/public", src)), src).toBe(true);
  }
}

describe("approved website plan, phase three", () => {
  it("places audience, problem, alert flow and feature carousel directly after the homepage hero", () => {
    const main = home.match(/<main\b[^>]*>[\s\S]*?<\/main>/)![0];
    const ids = [...main.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.filter(id => id !== "home-aging-checklist").slice(0, 5)).toEqual(["hero", "who", "problem", "how", "features"]);
    expect(text(section(home, "who"))).toContain("Who are you protecting today?");
    expect(text(section(home, "problem"))).toContain("What if you can't call for help?");
    expect(text(section(home, "how"))).toContain("An alert is only the beginning.");
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("puts one exact primary hero trial CTA immediately above the store badges", () => {
    const hero = section(home, "hero");
    expect(hero).toContain(`<div class="hero-actions"><a class="btn trial-link" href="${trialSignupUrl}">Start Your 7-Day Free Trial</a></div><div class="store-row">`);
    expect(trialActions(hero)).toHaveLength(1);
    expect(hero).toContain("download-on-the-app-store.webp");
    expect(hero).toContain("get-it-on-google-play.webp");
    assertTrialActions(home, 8);
    expect(home).not.toMatch(/<button\b[^>]*class="[^"]*\btrial\b[^"]*"/);
  });

  it("states critical health as the primary doorway and keeps the global six-feature order", () => {
    const hero = section(home, "hero");
    expect(hero).toContain("Your primary entry point.");
    expect(hero).toContain('<a href="/features/health-monitoring">Start with Critical Health Readings &amp; Alerts</a>');
    const features = section(home, "features");
    const cards = [...features.matchAll(/<article\b[^>]*\bid="(safety-feature-\d+)"/g)].map((match) => match[1]);
    expect(cards.slice(0, 6)).toEqual(["safety-feature-4", "safety-feature-9", "safety-feature-1", "safety-feature-2", "safety-feature-3", "safety-feature-10"]);
    expect(features).toContain(wellnessScreen);
    expect(features).toContain("/family-v4/safety-check-mockup.d77e070d7c15.webp");
    expect(features).not.toContain("/nurses-v15.20261207/mysentry-emergency-contacts-interface-ac72569d.webp");
    expect(cards).toHaveLength(6);
  });

  it("gives the homepage seniors path and seniors page a health-and-fall co-lead", () => {
    const parentCard = section(home, "who").match(/<article\b[^>]*>[\s\S]*?<\/article>/)![0];
    expect(parentCard).toContain('href="/seniors"');
    expect(text(parentCard)).toContain("Critical health readings, fall alerts and a plan for reaching help.");
    const hero = section(SENIORS_V6_HTML, "hero");
    expect(hero).toContain('aria-label="Critical health monitoring and fall detection for seniors"');
    expect(hero).toContain('href="#health">Critical health monitoring</a>');
    expect(hero).toContain('href="#fall-detection">Fall detection</a>');
    const ids = [...SENIORS_V6_HTML.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.slice(0, 5)).toEqual(["hero", "senior-concerns", "health", "fall-detection", "daily"]);
    const health = section(SENIORS_V6_HTML, "health");
    expect(health).toContain(wellnessScreen);
    for (const n of [1, 2, 3]) expect(health).toContain(`class="health-icon" aria-hidden="true">${n}</div>`);
    const fall = section(SENIORS_V6_HTML, "fall-detection");
    expect(text(fall)).toContain("What if you fall and can't get up?");
    expect(text(fall)).toContain("A connected watch with fall detection turned on starts a safety check after a detected hard fall. If you cannot answer, an alarm may be sent.");
    expect(text(fall)).not.toContain("Not every fall is detected.");
    expect(fall).toContain("/seniors-v6/hero-fall-alert-watch.253a095f3203.webp");
    expect(text(fall)).toContain("Are you safe? Or do you need help?");
    expect(text(fall)).toContain("Apple Watch Series 7 or newer, with watchOS 11 or later.");
    expect(text(fall)).toContain("Samsung Galaxy Watch 6 or newer");
    for (const n of [1, 2, 3]) expect(fall).toContain(`class="ico" aria-hidden="true">${n}</div>`);
    assertTrialActions(SENIORS_V6_HTML, 8);
  });

  it("preserves the exact Rapid Response Monitoring carousel replacement and numbered alert flow", () => {
    const features = section(home, "features");
    const card = features.match(/<article\b[^>]*\bid="safety-feature-10"[^>]*>[\s\S]*?<\/article>/)![0];
    expect(text(card)).toContain("An alert needs a response plan.");
    expect(card).not.toContain("Included in all paid plans.");
    const flow = section(home, "how");
    expect(flow).toContain("24/7 professional monitoring provided by Rapid Response Monitoring.");
    for (const sentence of ["An alert starts a safety check.", "Your trusted people are notified.", "A person can review the details."]) expect(text(flow)).toContain(sentence);
    expect([...flow.matchAll(/class="response-step" data-step="(\d)"/g)].map((match) => match[1])).toEqual(["0", "1", "2"]);
  });

  it("keeps homepage Family GPS a summary with its real map, three steps and existing exploration link", () => {
    const gps = section(home, "family");
    expect(text(gps)).toContain("Did they get there?");
    expect(gps).toContain(FAMILY_GPS_ASSETS.home[1]);
    expect(gps).not.toContain("fgps-steps");
    expect(text(gps)).toContain("Later detected crossings of active zones generate app alerts");
    expect(gps).toMatch(/class="fgps-cta" href="\/features\/family-gps">Explore Family GPS/);
    expect(gps).not.toMatch(/class="fgps-(?:detail|permissions|emergency|limits)"|class="mysentry-pricing-offer"/);
    expect(gps).not.toContain("Phone permissions, operating-system controls, connectivity and privacy obligations still apply.");
  });

  it("renders pricing's full shared story in both React's registry and initial HTML", async () => {
    const html = renderApprovedPage(pricing);
    expect(APPROVED_PAGE_HTML["/pricing"]).toBe(html);
    expect(read("client/src/pages/Pricing.tsx")).toContain('<ApprovedPublicPage page={page} />');
    const initial = renderSeoHtml('<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>', await resolveMeta("/pricing", "https://mysentry.ai"));
    const initialText = text(initial);
    expect(initialText.split(" ").length).toBeGreaterThan(700);
    for (const s of pricing.sections) {
      expect(initial).toContain(`id="${s.id}"`);
      expect(initialText).toContain(s.heading);
    }
    for (const sentence of [
      "Mom feels unwell, and she is home alone. Who knows when she needs support?",
      "You deserve to live independently, with a way to reach help when it matters.",
      "MySentry learns your usual resting heart rate from a supported watch. When a reading stays critical and you do not respond to the check, MySentry alerts your trusted contacts and 24/7 professional monitoring.",
      "Make the plan together.",
      "Keep living your life. Have a plan for help.",
      trialTerms,
    ]) expect(initialText).toContain(sentence);
    expect(BOUNDARIES).toBe("");
    expect(initialText).not.toContain("Important service information");
    expect((text(html).match(/24\/7 professional monitoring included in all paid plans\./g) ?? [])).toHaveLength(1);
  });

  it("shows full monthly prices and correct annual comparisons, preserving descriptions and included lists", () => {
    const plans = section(renderApprovedPage(pricing), "pricing-plans");
    const cards = [...plans.matchAll(/<article class="approved-pricing-card"[\s\S]*?<\/article>/g)].map((match) => match[0]);
    expect(cards).toHaveLength(2);
    const expectations = [
      { id: "individual", description: "For you", monthly: "$15", annual: "$144", basis: "$180", included: ["Critical health readings on supported devices", "Up to 5 trusted contacts", "Supported safety and wellness features", "24/7 professional monitoring"] },
      { id: "family", description: "For the whole family", monthly: "$30", annual: "$288", basis: "$360", included: ["You plus up to 5 loved ones, 6 people total", "Personal safety features for the family", "Family GPS and shared zones", "Arrival and departure alerts", "Family admin and parental controls", "24/7 professional monitoring included"] },
    ];
    expectations.forEach((expected, i) => {
      const card = cards[i];
      expect(card).toContain(`id="${expected.id}-plan-title"`);
      expect(text(card)).toContain(expected.description);
      expect([...card.matchAll(/<strong\b[^>]*>(\$[\d.]+)<\/strong>/g)].map((match) => match[1])).toEqual([expected.monthly, expected.annual]);
      expect(card).not.toMatch(/<del\b[^>]*>\$(?:15|30)<\/del>/);
      expect(Number(expected.annual.slice(1)) * 100).toBe(Number(expected.basis.slice(1)) * 80);
      expect([...card.matchAll(/<li>([^<]+)<\/li>/g)].map((match) => text(match[1]))).toEqual(expected.included);
      expect(card.replace(/<[^>]+>/g, "")).toContain(`${expected.monthly}/month`);
      expect(text(card)).toMatch(/save 20% compared with monthly billing/i);
      expect(text(card)).toMatch(/billed annually/i);
      expect(card).not.toMatch(/33%|December 31|\$(?:10|20|120|240)\b/);
      expect(trialActions(card)).toEqual([]);
      const suffixes = expected.id === "individual" ? ["001", "002"] : ["003", "004"];
      for (const [index, cycle] of (["monthly", "yearly"] as const).entries()) {
        expect(card).toContain(`data-plan-signup="${expected.id}" data-billing-cycle="${cycle}" href="https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440${suffixes[index]}"`);
      }
    });
    expect(text(plans)).toContain(trialTerms);
    expect(plans).not.toContain("$4.99");
  });

  it("keeps Ring separately priced and billed and does not publish a conditional Free plan", () => {
    const html = renderApprovedPage(pricing);
    const ring = section(html, "pricing-ring-offer");
    expect(text(ring)).toContain("$4.99/month per device through the Ring App Store. This is a separate Ring offer, not the Individual or Family service plan.");
    expect(text(ring)).toContain("Ring and MySentry subscriptions have separate billing and terms.");
    expect(ring).toContain('href="https://ring.com/appstore/mysentry?q=mysen"');
    expect(trialActions(ring)).toHaveLength(0);
    assertTrialActions(html, 4);
    for (const source of [html, section(home, "pricing")]) {
      expect(source).not.toMatch(/<h[1-6][^>]*>\s*Free(?: plan)?\s*<\//i);
      expect(source).not.toMatch(/id="free(?:-plan)?"|\$0(?:[\s<]|\/)|Free plan includes/i);
    }
    const homePrices = section(home, "pricing");
    for (const figure of ["$15", "$180", "$144", "$30", "$360", "$288", "$4.99"]) expect(homePrices).toContain(figure);
    expect(homePrices).not.toMatch(/33%|December 31|\$(?:10|20|120|240)\b/);
    expect(text(homePrices)).toContain("You plus up to 5 loved ones, 6 people total");
    expect(text(homePrices)).toContain("Ring offer billed separately.");
  });

  it("uses the exact new-year safety-planning banner on all phase-three campaign pages", () => {
    expect(text(yearEndOfferHtml())).toBe(exactBanner);
    for (const html of [SENIORS_V6_HTML, FAMILY_V4_HTML, HOW_IT_WORKS_V14_HTML, NURSES_V15_HTML, FAMILY_GPS_FEATURE_HTML, renderApprovedPage(pricing)]) expect(html).toContain(yearEndOfferHtml());
    const banner = section(home, "hero").match(/<div\b[^>]*class="year-end-offer new-year-banner"[^>]*>[\s\S]*?<\/div>/)![0];
    const visible = text(banner);
    expect(visible).toBe(exactBanner);
    expect(banner).toContain('role="note" aria-label="New Year safety planning"');
    expect(banner).not.toMatch(/<del\b|33%|December|\$\d/);
  });

  it("numbers the families sections consecutively without skipping 05", () => {
    const numbers = [...FAMILY_V4_HTML.matchAll(/<div class="eyebrow">(\d{2}) \/[^<]*<\/div>/g)].map((match) => match[1]);
    expect(numbers).toEqual(["01", "02", "03", "04", "05", "06", "07", "08"]);
    expect(section(FAMILY_V4_HTML, "daily")).toContain("05 / Your family’s day");
    expect(section(FAMILY_V4_HTML, "ring")).toContain("06 / Already a Ring subscriber?");
    expect(section(FAMILY_V4_HTML, "plans")).toContain("07 / One subscription");
    expect(section(FAMILY_V4_HTML, "getting-started")).toContain("08 / Getting started");
    assertTrialActions(FAMILY_V4_HTML, 8);
  });

  it("changes /get only by adding the approved reassurance line under both store buttons", () => {
    // Fixed pre-phase-three baseline keeps the exception meaningful after release.
    const baseline = execFileSync("git", ["show", "7e7f7f5:server/smartGet.ts"], { cwd: root, encoding: "utf8" });
    const addedLine = "<p>7-day free trial. No credit card needed. Cancel anytime.</p>\n";
    const current = read("server/smartGet.ts");
    expect(current.split(addedLine)).toHaveLength(2);
    expect(current.replace(addedLine, "")).toBe(baseline);
    expect(SMART_GET_HTML).toMatch(/id="get-google-play"[\s\S]*?<\/a>\n<\/div>\n<p>7-day free trial\. No credit card needed\. Cancel anytime\.<\/p>\n<a class="get-pricing"/);
  });

  it("puts the exact contextual partner link inside the how-it-works Partner portal card", () => {
    const cards = [...section(HOW_IT_WORKS_V14_HTML, "ecosystem").matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)].map((match) => match[0]);
    const partner = cards.find((card) => card.includes("<h3>Partner portal</h3>"));
    expect(partner).toBeDefined();
    expect(partner).toContain('<a class="inline-link" href="/partners">Security dealer or monitoring partner? See how partnering works.</a>');
    expect(partner).toContain("partner-portal-v8.webp");
    expect(HOW_IT_WORKS_V14_HTML).toContain('<div class="eco-visual eco-app"></div>');
    expect(HOW_IT_WORKS_V14_HTML).not.toContain("mysentry-app-home-screen");
    assertTrialActions(HOW_IT_WORKS_V14_HTML, 2);
  });

  it("places Ikarya immediately after seniors pricing and retains its coming-soon limitations", () => {
    const ids = [...SENIORS_V6_HTML.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(ids[ids.indexOf("plans") + 1]).toBe("ikarya");
    const ikarya = section(SENIORS_V6_HTML, "ikarya");
    expect(ikarya).toContain('<span class="watch-tag">Coming soon</span>');
    expect(text(ikarya)).toContain("Coming soon. Send a booking inquiry. Requires a nearby connected phone.");
    const baseline = execFileSync("git", ["show", "7e7f7f5:shared/seniors-v6.ts"], { cwd: root, encoding: "utf8" });
    const previousHtml = JSON.parse(baseline.match(/export const SENIORS_V6_HTML = (".*");/)![1]) as string;
    expect(ikarya.replace("08 / Choose a supported watch", "05 / Choose a supported watch")).toBe(section(previousHtml, "ikarya").replace("; not every fall is detected", "").replace("; feature availability depends on region, connectivity and permissions", ""));
  });

  it("holds the alternate GPS departure/home visual while retaining GPS maps, setup and trial links", () => {
    for (const html of [FAMILY_GPS_FEATURE_HTML, familyGpsTeaser("GPS", "Check in", "departure")]) {
      for (const src of FAMILY_GPS_ASSETS.departure) expect(html).not.toContain(src);
      expect(html).not.toMatch(/mysentry-app-home-screen|mysentry-panic-alarm-screen/);
      assertLocalMedia(html);
    }
    expect(FAMILY_GPS_FEATURE_HTML).toContain(FAMILY_GPS_ASSETS.home[1]);
    expect(FAMILY_GPS_FEATURE_HTML).toContain(FAMILY_GPS_ASSETS.create[1]);
    expect(FAMILY_GPS_FEATURE_HTML).toContain(FAMILY_GPS_ASSETS.controls[1]);
    expect([...section(FAMILY_GPS_FEATURE_HTML, "gps-setup").matchAll(/class="gps-step-number">(\d{2})<\/span>/g)].map((match) => match[1])).toEqual(["01", "02", "03"]);
    const actions = trialActions(FAMILY_GPS_FEATURE_HTML);
    expect(actions).toHaveLength(4);
    for (const action of actions) expect(action).toEqual({ href: trialSignupUrl, label: `${trial} ↗` });
    expect(text(FAMILY_GPS_FEATURE_HTML)).toContain("Zone crossings do not activate Panic, professional monitoring, emergency dispatch or Ring cameras.");
  });

  it("holds unavailable PANIC/demo visuals without substitutions on homepage, seniors and nurses", () => {
    const sources = [home, SENIORS_V6_HTML, FAMILY_V4_HTML, HOW_IT_WORKS_V14_HTML, NURSES_V15_HTML, FAMILY_GPS_FEATURE_HTML, renderApprovedPage(pricing)];
    for (const html of sources) {
      expect(html).not.toMatch(/fall-response-7s|fall-response-poster|mysentry-app-home-screen-panic\.jpg|mysentry-panic-alarm-screen|\/approved-plan-assets\//);
      assertLocalMedia(html);
    }
    const features = section(home, "features");
    for (const id of [1, 2, 3]) {
      const card = features.match(new RegExp(`<article\\b[^>]*\\bid="safety-feature-${id}"[^>]*>[\\s\\S]*?<\\/article>`))![0];
      expect(card).toContain("approved-copy-only");
      expect(card).not.toMatch(/<img\b|<video\b|<svg\b/);
    }
    const nurseSafety = NURSES_V15_HTML.match(/<article\b[^>]*\bid="service-1"[^>]*>[\s\S]*?<\/article>/)![0];
    expect(nurseSafety).toContain('<span class="service-art" hidden="" aria-hidden="true"></span>');
    expect(nurseSafety).not.toMatch(/<img\b/);
    expect(text(nurseSafety)).toContain("Start an alert from your phone, an enabled voice command or a compatible watch.");
    expect(NURSES_V15_HTML).toContain(wellnessScreen);
    expect(NURSES_V15_HTML).toContain("mysentry-emergency-contacts-interface-ac72569d.webp");
  });

  it("uses the exact direct trial action on every nurses decision point", () => {
    assertTrialActions(NURSES_V15_HTML, 6);
    expect(NURSES_V15_HTML).not.toMatch(/<a\b[^>]*href="\/download"/);
  });

  it("regenerates the authoritative public shell without unrelated deployment or dependency changes", () => {
    for (const [markup, pattern] of [
      [PUBLIC_HEADER_HTML, /<header class="site-header"[\s\S]*?<\/header>/],
      [PUBLIC_BANNER_HTML, /<div class="topbar"[\s\S]*?<\/div>/],
      [PUBLIC_FOOTER_HTML, /<footer class="site-footer"[\s\S]*?<\/footer>/],
    ] as const) expect(markup).toBe(home.match(pattern)![0].replace(/src="assets\//g, 'src="/assets/'));
    expect(PUBLIC_HEADER_HTML).toContain(`<a class="header-cta" href="${trialSignupUrl}">Start Your 7-Day Free Trial</a>`);
    expect(PUBLIC_HEADER_HTML).toContain('class="nav-item nav-partners" href="/partners"');
    for (const file of ["Dockerfile", "package.json", "pnpm-lock.yaml"]) {
      expect(read(file)).toBe(execFileSync("git", ["show", `HEAD:${file}`], { cwd: root, encoding: "utf8" }));
    }
    expect(fs.existsSync(path.join(root, ".dockerignore"))).toBe(false);
  });
});
