import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { v14MockupKeys } from "../client/src/preview/V14HomepageMockups";
import { renderV14EditorPreview, v14MockupDefaults } from "./v14HomepageEditorPreview";

const home = readFileSync("client/public/mysentry-homepage-v14.html", "utf8");
const visibleKeys = ["hero", "responseContacts", "responseMonitoring", "health", "safetyCheck", "emergencyContacts", "ring"];
const heldKeys = ["responsePanic", "panic", "fall", "crash", "meetsafe", "automatedCall"] as const;
function elements(html = home) {
  const defaults = v14MockupDefaults(html);
  return Object.fromEntries(v14MockupKeys.map((key, index) => [key, {
    props: { ...defaults[key], "data-loc": `client/src/preview/V14HomepageMockups.tsx:${index + 10}:11`, style: {} },
  }])) as Parameters<typeof renderV14EditorPreview>[1];
}

const legacySources = [
  "mysentry-home-screen-on-a-phone-held-in-hand", "mysentry-panic-alarm-screen",
  "mysentry-emergency-contact-alert-screen", "mysentry-professional-monitoring-support-screen",
  "mysentry-panic-alarm-app-illustration", "mysentry-fall-detection-app-illustration",
  "mysentry-crash-detection-app-illustration", "mysentry-health-monitoring-app-illustration",
  "mysentry-safety-check-app-illustration", "mysentry-meetsafe-app-illustration",
  "mysentry-automated-call-app-illustration", "mysentry-emergency-contacts-app-illustration",
  "official-mysentry-ring-camera-and-location-screens",
];
const legacy = `<html><head></head><body>${legacySources.map(source => `<img src="/fixture/${source}-453w.webp" alt="Fixture">`).join("")}</body></html>`;

describe("approved homepage native editor regression", () => {
  it("maps the current seven visible targets without a preview 500 and reserves all native keys", () => {
    const defaults = v14MockupDefaults(home);
    expect(Object.keys(defaults)).toEqual([...v14MockupKeys]);
    expect(Object.entries(defaults).filter(([, props]) => props.src).map(([key]) => key).sort()).toEqual([...visibleKeys].sort());
    expect(defaults.hero.src).toContain("family-relaxing-together-at-home.webp");
    expect(defaults.health.src).toContain("mysentry-wellness-monitoring-interface");
    expect(defaults.safetyCheck.src).toContain("safety-check-mockup");
    expect(defaults.emergencyContacts.src).toContain("mysentry-emergency-contacts-interface");
    for (const key of heldKeys) expect(defaults[key]).toEqual({});
  });

  it("projects only visible native locations without adding images, held artwork, or production attributes", () => {
    const preview = renderV14EditorPreview(home, elements());
    expect([...preview.matchAll(/data-homepage-edit-key="([^"]+)"/g)].map(match => match[1]).sort()).toEqual([...visibleKeys].sort());
    expect(preview.match(/<img\b/g)?.length).toBe(home.match(/<img\b/g)?.length);
    for (const key of heldKeys) expect(preview).not.toContain(`data-homepage-edit-key="${key}"`);
    expect(preview).not.toContain("mysentry-app-home-screen-panic.jpg");
    expect(preview).not.toContain("fall-response-7s.");
    expect(home).not.toContain("data-homepage-edit-key=");
  });

  it.each(visibleKeys)("rejects a duplicate %s key in defaults and direct projection", key => {
    const selected = v14MockupDefaults(home)[key as typeof v14MockupKeys[number]];
    const duplicate = `<img class="${selected.className ?? ""}" src="${selected.src}" alt="Duplicate">`;
    expect(() => v14MockupDefaults(home + duplicate)).toThrow("seven unique");
    expect(() => renderV14EditorPreview(home + duplicate, elements())).toThrow("seven unique");
  });

  it("rejects a missing or unrecognized required approved screen rather than silently accepting fewer targets", () => {
    const src = String(v14MockupDefaults(home).health.src);
    expect(() => v14MockupDefaults(home.replace(src, "/unknown-screen.webp"))).toThrow("seven unique");
    expect(() => v14MockupDefaults(home.replace('class="device hero-people-photo"', 'class="device"'))).toThrow("seven unique");
  });

  it("keeps the thirteen-target legacy contract strict outside the approved rebuild", () => {
    expect(Object.values(v14MockupDefaults(legacy)).every(props => Boolean(props.src))).toBe(true);
    expect(renderV14EditorPreview(legacy, elements(legacy)).match(/data-homepage-edit-key="/g)).toHaveLength(13);
    expect(() => v14MockupDefaults(legacy.replace(/<img[^>]*>/, ""))).toThrow("thirteen unique");
    expect(() => v14MockupDefaults(legacy + '<img src="/fixture/mysentry-panic-alarm-screen-453w.webp">')).toThrow("thirteen unique");
  });

  it("retains native location validation and local style projection without old geometry", () => {
    const projected = elements();
    projected.health.props.style = { width: 510, opacity: 0.8 };
    const preview = renderV14EditorPreview(home, projected);
    expect(preview).toContain("width:510px !important;opacity:0.8 !important");
    expect(preview).not.toContain("-267px");
    projected.health.props["data-loc"] = "unverified";
    expect(() => renderV14EditorPreview(home, projected)).toThrow("native editor location: health");
  });
});
