import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import health from "../../shared/website-20261230/health";
import features from "../../shared/website-20261230/features";
import partners from "../../shared/website-20261230/partners";
import panic from "../../shared/website-20261230/panic";
import fall from "../../shared/website-20261230/fall";
import crash from "../../shared/website-20261230/crash";
import monitoring from "../../shared/website-20261230/monitoring";
import { renderApprovedPage } from "../../shared/website-20261230/template";
import { currentPlanPriceHtml, monthlyPricingSummaryHtml } from "../../shared/monthly-pricing-html";
import { SENIORS_V6_HTML } from "../../shared/seniors-v6";
import { yearEndOfferHtml } from "../../shared/year-end-offer";

const root = path.resolve(import.meta.dirname, "../..");
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const text = (html: string) => html.replace(/<\/(?:p|h[1-6]|div|section)>/g, " ").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const section = (html: string, id: string) => html.match(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?<\\/section>`))![0];
const count = (html: string, phrase: string) => html.split(phrase).length - 1;
const coreIds = ["4", "9", "1", "2", "3", "10"];

describe("December 30 authorized cognitive-load release", () => {
  it("keeps six homepage feature cards, in their existing core order", () => {
    const carousel = section(home, "features");
    expect([...carousel.matchAll(/<article\b[^>]*id="safety-feature-(\d+)"/g)].map(m => m[1])).toEqual(coreIds);
    expect(carousel).not.toMatch(/12 features|\/ 12/);
    const featureHtml = renderApprovedPage(features);
    for (const id of ["alert-video-context", "safety-checks", "meetsafe", "automated-call", "emergency-contacts"]) expect(featureHtml).toContain(`id="${id}"`);
    expect(featureHtml).toContain("HRV");
  });
  it("keeps only three audience choices while retaining the full lower Ring section", () => {
    const picker = section(home, "who");
    expect([...picker.matchAll(/class="aud-card[^\"]*"/g)]).toHaveLength(3);
    expect([...picker.matchAll(/data-aud="\d"/g)]).toHaveLength(3);
    for (const label of ["MY PARENT", "MY FAMILY", "MYSELF"]) expect(picker).toContain(label);
    expect(picker).not.toContain("MY PATIENTS AND ME");
    expect(picker).not.toContain("MY RING HOME");
    expect(section(home, "ring")).toContain("ring.com/appstore/mysentry");
    expect(read("client/public/homepage-v14.20261203/homepage-2.js")).toContain("Math.floor(cards.length/2)");
  });
  it("has one homepage plan-card block and one alert-flow telling", () => {
    expect(home).not.toContain('id="approved-home-price-strip"');
    expect(count(home, 'id="pricing"')).toBe(1);
    const main = home.match(/<main\b[^>]*>[\s\S]*?<\/main>/)![0];
    expect(count(main, "An alert starts a safety check.")).toBe(1);
    expect(count(main, "Your trusted people are notified.")).toBe(1);
    expect(count(main, "A person can review the details.")).toBe(1);
    expect(count(main, "included in all paid plans")).toBe(1);
  });
  it("keeps one Family GPS summary with its real map and exact child-sharing mechanism", () => {
    const gps = section(home, "family");
    expect(gps).toContain("family-gps-homezone-960.cd859cea37e9.webp");
    expect(text(gps)).toContain("An assigned child's available location is shared automatically, subject to phone permissions and connectivity.");
    expect(gps).not.toContain("fgps-steps");
    expect(gps).not.toContain("mysentry-pricing-offer");
    expect(count(home, 'data-family-gps="home"')).toBe(1);
  });
  it("formats both plan prices exactly without changing any monthly or annual figure", () => {
    expect(text(currentPlanPriceHtml("family"))).toBe("Family $20/month until December 31 (regular $30). Yearly $240 (regular $288).");
    expect(text(currentPlanPriceHtml("individual"))).toBe("Individual $10/month until December 31 (regular $15). Yearly $120 (regular $144).");
    expect(monthlyPricingSummaryHtml({ includeMonitoring: false })).not.toContain("included in all paid plans");
    expect(monthlyPricingSummaryHtml()).toContain("Ring $4.99/month per device is a separate Ring offer.");
    expect(text(yearEndOfferHtml())).toBe("Year-end offer until December 31. Monthly plans 33% off: Family $20/mo, Individual $10/mo. Yearly plans: Family $240/yr, Individual $120/yr.");
  });
  it("keeps one health story and one private-wellness sentence", () => {
    const html = renderApprovedPage(health);
    expect(health.sections.map(s => s.id)).not.toContain("health-after-alert");
    expect(count(html, 'class="gps-setup"')).toBe(1);
    expect(count(html, "Private wellness data is not continuously exposed to family members.")).toBe(1);
    expect(html).not.toContain("Critical health monitoring is the primary entry point to MySentry.");
    expect(html).toContain("notify trusted contacts and reach professional monitoring");
  });
  it("states all-paid monitoring once on each approved core feature page", () => {
    for (const page of [health, features, panic, fall, crash, monitoring]) {
      expect((renderApprovedPage(page).match(/included in all paid plans/gi) ?? []).length, page.path).toBe(1);
    }
  });
  it("removes internal card labels and gives supporting cards their existing problem line first", () => {
    const html = renderApprovedPage(features);
    expect(html).not.toMatch(/YOUR PRIMARY ENTRY POINT|CORE FEATURES/);
    for (const [problem, name] of [["Give the alert more context.", "Alert Video Context"], ["What if you’re meeting someone and want backup?", "MeetSafe"], ["What if you need an easy way out of a bad situation?", "Automated Call"]]) {
      expect(html).toContain(`<h3>${problem}</h3><p class="gps-kicker">${name}</p>`);
    }
  });
  it("moves the unchanged full partner table below the FAQ and limits the main money section", () => {
    const html = renderApprovedPage(partners);
    const money = text(section(html, "partner-money"));
    expect(money.match(/\$[\d,.]+/g)).toEqual(["$7.50", "$13,800", "$89,700"]);
    expect(section(html, "partner-money")).not.toContain("<table");
    const faq = section(html, "partner-faq-and-close");
    expect(faq.indexOf("<table")).toBeGreaterThan(faq.lastIndexOf("</details>"));
    const before = execFileSync("git", ["show", "d185697:shared/website-20261230/partners.ts"], { cwd: root, encoding: "utf8" });
    const rows = before.match(/const moneyStatements = \[([\s\S]*?)\];/)![1];
    expect(read("shared/website-20261230/partners.ts").match(/const moneyStatements = \[([\s\S]*?)\];/)![1]).toBe(rows);
    expect(faq).toContain("$149,040");
    expect(html).toContain("Meet Margaret, 74.");
  });
  it("preserves watch/phone facts while presenting compatibility only once", () => {
    for (const page of [fall, crash]) {
      const html = renderApprovedPage(page);
      expect(count(html, "Apple Watch Series 7 or newer")).toBe(1);
      expect(count(html, "Samsung Galaxy Watch 6 or newer")).toBe(1);
      expect(html).toContain("watchOS 11 or later");
      expect(html).toContain("compatible Android phone");
    }
    expect(renderApprovedPage(fall)).toContain("Compatible iPhone needed for Apple Watch.");
    for (const name of ["AutomatedCall", "EmergencyContacts", "FamilyConnectivity", "LiveVideoResponse", "SafetyCheckInApp"]) {
      const source = read(`client/src/pages/features/${name}.tsx`);
      expect(source).toContain('primaryCta={{ text: "Start Your 7-Day Free Trial", href: FREE_TRIAL_SIGNUP_URL }}');
      expect(source.match(/devices: /g)).toHaveLength(1);
    }
  });
  it("preserves grammatical context verbs when trimming compatibility qualifiers", () => {
    expect(read("client/src/pages/features/EmergencyContacts.tsx")).toContain("information supported by the alert");
    expect(read("shared/website-20261230/panic.ts")).toContain("alert context supported by your device");
    for (const name of ["EmergencyContacts", "SafetyCheckInApp"]) {
      expect(read(`client/src/pages/features/${name}.tsx`)).not.toContain("through channels.");
    }
  });
  it("keeps seniors section numbering consecutive", () => {
    const numbers = [...SENIORS_V6_HTML.matchAll(/class="eyebrow">(\d{2}) \/ /g)].map(m => m[1]);
    expect(numbers.map(Number)).toEqual(numbers.map((_, i) => i + 1));
    expect(numbers.length).toBeGreaterThanOrEqual(8);
  });
});
