import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PUBLIC_FEATURES } from "../shared/public-feature-catalog";
import { PUBLIC_HEADER_HTML } from "../client/src/components/public-shell/publicShellMarkup";
import { ROUTE_META } from "../shared/seo/route-meta";
const read = (p: string) => readFileSync(p, "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const expected = [
  ["Critical Health Readings & Alerts", "/features/health-monitoring"],
  ["Family GPS", "/features/family-gps"],
  ["Panic Alarm by voice, watch tap or phone", "/features/panic-button-app"],
  ["Fall Detection", "/features/fall-detection-app"],
  ["Crash Detection", "/features/crash-detection"],
  ["24/7 Professional Monitoring & Emergency Response", "/features/24-7-professional-monitoring"],
  ["Alert Video Context", "/features/live-video-response"],
  ["Wellness Signals", "/features/health-monitoring"],
  ["Safety Checks", "/features/safety-check-in-app"],
];
const decode = (v: string) => v.replace(/&amp;/g, "&");
describe("health-first Features and complete service positioning", () => {
  it("defines the exact approved nine features and destinations", () => {
    expect(PUBLIC_FEATURES.map(f => [f.title, f.href])).toEqual(expected);
  });
  it.each([home, PUBLIC_HEADER_HTML])("uses the same exact order in the static and shared mobile/desktop menu", source => {
    const panel = source.split('id="navFeaturesPanel"')[1].split('class="nav-panel-footer"')[0];
    const actual = [...panel.matchAll(/<a class="nav-submenu-link" href="([^"]+)"><span class="nav-label">([^<]+)<\/span>/g)].map(m => [decode(m[2]), m[1]]);
    expect(actual).toEqual(expected);
  });
  it("aligns the existing homepage feature carousel without replacing its controllers", () => {
    const features = home.split('id="features"')[1].split('class="peace-stack-end"')[0];
    const labels = [...features.matchAll(/class="peace-kicker">([^<]+)</g)].map(m => decode(m[1]));
    expect(labels.slice(0, 9)).toEqual(expected.map(v => v[0]));
    expect(labels.slice(9)).toEqual(["MeetSafe", "Automated Call", "Emergency Contacts"]);
    expect(home).toContain("mobile-cards.js");
  });
  it("uses the canonical catalog for the feature hub and the same ordering on pricing", () => {
    expect(read("client/src/pages/features/FeaturesHub.tsx")).toContain("...PUBLIC_FEATURES.map");
    const pricing = read("client/src/pages/Pricing.tsx").split("const FEATURES_B2C = [")[1].split("];", 1)[0];
    const labels = [...pricing.matchAll(/"([^"]+)"/g)].map(m => m[1]);
    expect(labels.slice(0, 9).map(v => v.toLowerCase())).toEqual([
      "critical health readings & alerts on supported devices", "family gps on the family plan", "panic alarm by voice, watch tap or phone", "supported-device fall detection", "supported-device crash detection", "24/7 professional monitoring & emergency response coordination", "alert video context, with permission", "wellness signals from compatible devices", "safety checks",
    ]);
  });
  it("names the relevant health destination and retains non-medical limitations", () => {
    expect(ROUTE_META["/features/health-monitoring"].title).toBe("Critical Health Readings & Alerts");
    expect(read("client/src/pages/features/HealthMonitoring.tsx")).toContain("does not diagnose");
    expect(PUBLIC_FEATURES[5].description).toContain("Included in all paid plans");
    expect(PUBLIC_FEATURES[1].description).toContain("Only the Family Admin");
    expect(PUBLIC_FEATURES[1].description).toContain("assigned children share automatically");
  });
  it("positions the complete service while preserving genuine app-download actions", () => {
    expect(home).toContain("MySentry is your family safety and health monitoring service");
    expect(home).toContain("Critical health readings, Family GPS, panic, fall and crash alerts connect you with trusted contacts");
    expect(home).toContain("Open Family GPS");
    expect(home).toContain("Download on the App Store");
    expect(home).not.toContain("Explore the app");
    const students = read("client/src/pages/who-we-protect/Students.tsx");
    expect(students).not.toContain("$6 total");
    expect(students).toContain("you plus up to 5 loved ones, 6 people total");
  });
  it("preserves the hero promise, GPS section, contrast stylesheet and regular prices", () => {
    expect(home).toContain("Never Face an"); expect(home).toContain("Emergency Alone.");
    expect(home).toContain('data-family-gps="home"');
    expect(home).toMatch(/family-gps\.20261222\.[a-f0-9]+\.css/);
    expect(home).toContain('Family <del class="mysentry-regular-price">$30</del> <span class="mysentry-sale-price">$20</span>/month or <span class="mysentry-annual-price" data-pricing-cycle="yearly"><del class="mysentry-regular-price mysentry-annual-regular">$288</del> <span class="mysentry-sale-price mysentry-annual-sale">$240</span></span>/year');
    expect(home).toContain("33% off until December 31");
    expect(home).not.toContain("Supplied MySentry app mockup");
    expect(home).toContain("MySentry Family GPS app screen");
  });
  it("keeps the Dockerfile and exact historical Ring announcement byte-identical", () => {
    for (const [p, hash] of [
      ["Dockerfile", "6b3f5e6288367846f8c214f1b60f656809f4570a4d4d01681ffaa64a4a27a0c4"],
      ["shared/seo/exact-ring-press-release.ts", "4a044ac1ad7ec24eccdf68b6ff83fb321c5528a85872905da77f04ce3e4ce099"],
    ]) expect(createHash("sha256").update(readFileSync(p)).digest("hex")).toBe(hash);
  });
});
