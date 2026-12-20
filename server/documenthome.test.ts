import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { normalizeHomepageServiceCopy } from "./serviceCopyPreservation";

// The root homepage is this standalone document, not a newly assembled copy fixture.
const homepage = readFileSync("client/public/mysentry-homepage-v17.html", "utf8");
// Retain the exact historical pairs and hash for the preservation test only.
const copyChanges = [
  [
    "MySentry alerts the people you trust and can connect you to 24/7 help to arrange emergency assistance when you need it.",
    "MySentry can send safety alerts to chosen contacts. Eligible 24/7 monitoring agents can review alerts and coordinate next steps.",
  ],
  [
    "MySentry lets your trusted people know and can connect you with 24/7 support to help arrange emergency assistance and keep your family informed.",
    "Start an alert or a supported Safety Check. Share permitted details with chosen contacts. Eligible monitoring can review alerts and help coordinate next steps.",
  ],
  ["Send an alert", "Start an alert"],
  ["Get help moving", "Share allowed details"],
  ["Keep family informed", "Review next steps"],
  [
    "Urgent alerts can reach professional monitoring, where assistance is coordinated when needed, and family stays informed.",
    "When enabled and included in your plan, 24/7 monitoring can review available alert details and help coordinate next steps.",
  ],
  [
    "On plans with professional monitoring, the team can review an alert and contact emergency services when appropriate. Actual dispatch and arrival depend on the situation and service conditions.",
    "Eligible monitoring may review an alert and contact emergency services when appropriate. Dispatch and arrival are not guaranteed. Call 911 or local emergency services directly when safe and able.",
  ],
] as const;

function section(id: string): string {
  const match = homepage.match(new RegExp(`<section[^>]*id="${id}"[^>]*>([\\s\\S]*?)<\\/section>`));
  expect(match, `Existing homepage section #${id}`).not.toBeNull();
  return match![1];
}

function text(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

describe("November 30 home-owned supporting copy", () => {
  it("explains family safety and health awareness below the locked headline", () => {
    const hero = section("home");
    expect(hero).toContain("<h1><span>Never Face an</span><br/><em>Emergency Alone.</em></h1>");
    expect(hero).toContain("MySentry is your family's personal safety and health-awareness service.");
    expect(hero).toContain("Supported alerts and check-ins help connect your chosen people through your configured safety setup.");
    expect(hero).toContain("With 24/7 professional monitoring active, agents review permitted details.");
    expect(hero).toContain("Detection, delivery and emergency response aren't guaranteed.");
    expect(hero).toContain('href="/pricing#pricing-plans">Try MySentry Free for 7 Days');
  });

  it("reuses the three existing workflow slots in alert, permission and review order", () => {
    const intro = section("intro");
    expect(intro).toContain("<h2>One service for the people<br/><em>you look out for.</em></h2>");
    expect(intro).toContain("When your child heads out or an older parent lives independently, agree on a way to check in.");
    expect(intro).toContain("MySentry connects personal safety, health awareness and family check-ins for individuals, parents, children and relatives.");
    expect(intro).toContain("Use MySentry with supported Apple Watch, Samsung Galaxy Watch and Ring connections. Ikarya Watch: Coming Soon.");
    expect(intro).toContain("Set check-ins and choose contacts; unresolved check-ins follow your configured alert plan.");
    const labels = [...intro.matchAll(/<span class="help-step-label">([^<]*)<\/span>/g)].map(match => match[1]);
    expect(labels).toEqual(["Start an alert", "Share allowed details", "Review next steps"]);
    expect(intro).toContain('data-youtube="7eT5sQQgsm8"');
  });

  it("keeps monitoring conditional and states emergency-service boundaries in the existing FAQ", () => {
    expect(section("monitoring")).toContain("<p>With 24/7 professional monitoring active, agents review permitted alert details and coordinate next steps through the applicable response process.</p>");
    const faq = section("faq");
    const details = [...faq.matchAll(/<details>([\s\S]*?)<\/details>/g)].map(match => match[1]);
    expect(details).toHaveLength(4);
    const emergencyAnswer = details.find(detail => detail.includes("How does MySentry coordinate emergency help?"));
    expect(emergencyAnswer).toBeDefined();
    expect(text(emergencyAnswer!)).toContain("With professional monitoring active, agents review available alerts.");
    expect(text(emergencyAnswer!)).toContain("After verification, emergency escalation follows the applicable response process.");
    expect(text(emergencyAnswer!)).toContain("Device detection and alert delivery are not guaranteed.");
    expect(text(emergencyAnswer!)).toContain("Dispatch and arrival are not guaranteed.");
    expect(text(emergencyAnswer!)).toContain("Call 911 or local emergency services directly when safe and able.");
  });

  it("restores the seven historical allowlisted text nodes after exact approved later-copy reversal, retaining all other source bytes", () => {
    let restored = normalizeHomepageServiceCopy(homepage);
    for (const [before, after] of copyChanges) {
      expect(restored.split(after)).toHaveLength(2);
      expect(after).not.toMatch(/[\u2013\u2014]/);
      restored = restored.replace(after, before);
    }
    // Original supporting-copy compactness checks remain attached to that historical approval.
    expect(copyChanges[0][1].length - copyChanges[0][0].length).toBeLessThanOrEqual(15);
    expect(copyChanges[1][1].length - copyChanges[1][0].length).toBeLessThanOrEqual(15);
    // Contract baseline taken before any document implementation agent edits.
    // Includes head, h1, all tags/attributes, links, art, animation/style/script bytes,
    // Ring announcement, nav/footer, pricing amounts and limits, and unrelated copy.
    expect(createHash("sha256").update(restored).digest("hex")).toBe(
      "fd838d04197cb15109d2712231f6ba18bae1b3c5bdf279b290621057fd01ab44",
    );
  });
});
