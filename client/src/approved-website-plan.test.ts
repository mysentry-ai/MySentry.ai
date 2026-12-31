import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import partners from "../../shared/website-20261230/partners";
import monitoring from "../../shared/website-20261230/monitoring";
import { APPROVED_PAGE_HTML } from "../../shared/website-20261230/pages";
import { renderApprovedPage, BOUNDARIES } from "../../shared/website-20261230/template";

const trialSignupUrl = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";
const root = path.resolve(import.meta.dirname, "../..");
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

describe("owner-approved website plan, phase one", () => {
  it("renders the same complete story for React and initial HTML", () => {
    for (const page of [partners, monitoring]) {
      const html = renderApprovedPage(page);
      expect(APPROVED_PAGE_HTML[page.path]).toBe(html);
      expect(text(html).split(" ").length).toBeGreaterThan(500);
      expect(BOUNDARIES).toBe("");
      expect(html).not.toContain("Important service information");
      expect(html).not.toContain(String.fromCharCode(0x2014));
    }
  });
  it("preserves the exact dealer headline, story, earnings and closing copy", () => {
    const html = text(renderApprovedPage(partners));
    expect(partners.headline).toBe("From securing properties to protecting people.");
    expect(html).toContain("Meet Margaret, 74. She is one of your monitored customers. Her alarm is set and her house is covered. Then she walks out of her front door, and the coverage stops.");
    expect(html).toContain("Every Family plan pays you $7.50 a month, 25 percent of $30. Every paid worker license pays you $2 a month, 25 percent of the $8 employer price.");
    expect(html).toContain("Together that is $13,800 a month in month 12, and $89,700 across year one.");
    expect(html).toContain("At 90 percent retention, year two pays $12,420 a month, $149,040 across the year.");
    expect(html).not.toContain("Illustrative gross commissions before costs. Your agreement sets the rates.");
    expect(html).toContain("Margaret's dealer now protects Margaret, not just her house.");
    expect(html).toContain("Live Safe. Stay Healthy.");
    expect(renderApprovedPage(partners).match(/<details>/g)).toHaveLength(7);
    expect(renderApprovedPage(partners)).toContain('id="partner-close"');
    expect(renderApprovedPage(partners)).toContain('href="/contact"');
    expect(renderApprovedPage(partners)).not.toMatch(/lynn|sarni|mailto:lynn\.sarni@rrms\.com/i);
    expect(renderApprovedPage(partners)).toContain('href="#partner-close"');
    expect(html).toContain("Current public plans");
    expect(html).not.toMatch(/current public sale|33%|December 31/i);
  });
  it("preserves Rapid Response attribution and the exact three-step alert flow", () => {
    expect(monitoring.headline).toBe("An alert is only the beginning. A person reviews it.");
    expect(monitoring.intro).toBe("24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans. When an alert is not answered, a monitoring professional can review the details, try to reach you and help coordinate emergency assistance when appropriate.");
    const html = text(renderApprovedPage(monitoring));
    for (const line of ["An alert starts a safety check.", "Your trusted people are notified.", "A person can review the details.", "What the monitoring professional can see", "Live audio and video only when enabled and permitted."]) expect(html).toContain(line);
  });
  it("keeps process steps numbered and primary actions consistent", () => {
    for (const page of [partners, monitoring]) {
      const html = renderApprovedPage(page);
      for (const n of [1, 2, 3]) expect(html).toContain(`class="gps-step-number">${n}</span>`);
      const actions = [...html.matchAll(/<a class="gps-button" href="([^"]+)">([^<]+)/g)];
      expect(actions.length).toBeGreaterThanOrEqual(4);
      for (const [, href, label] of actions) {
        expect(label.trim()).toBe(page.path === "/partners" ? (href === "/contact" ? "Contact MySentry" : "Become a partner") : "Start Your 7-Day Free Trial");
        expect(page.path === "/partners" ? ["#partner-close", "/contact"] : [trialSignupUrl]).toContain(href);
      }
    }
  });
  it("uses existing local media and keeps separate Ring promotions off these pages", () => {
    for (const page of [partners, monitoring]) {
      const html = renderApprovedPage(page);
      for (const [, src] of html.matchAll(/(?:src|poster)="(\/[^"]+)"/g)) expect(fs.existsSync(path.join(root, "client/public", src)), src).toBe(true);
      expect(html).not.toContain("Ring $4.99/month per device is a separate Ring offer.");
    }
  });
  it("adds Partners directly to the authoritative main menu", () => {
    const home = fs.readFileSync(path.join(root, "client/public/mysentry-homepage-v14.html"), "utf8");
    expect(home).toContain('class="nav-item nav-partners" href="/partners"');
  });
});
