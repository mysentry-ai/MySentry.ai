import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import postcss from "postcss";

const root = path.resolve(import.meta.dirname, "..");
const baseline = "c0710ba1";
const homePath = "client/public/mysentry-homepage-v17.html";
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const before = (file: string) => execFileSync("git", ["show", `${baseline}:${file}`], { cwd: root, encoding: "utf8" });
const home = read(homePath);
const old = before(homePath);
const controls = read("client/public/mysentry-homepage-peace.20261202.js");
const blocks = (html: string, tag: string) => html.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi")) || [];
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const main = blocks(home, "main")[0];

function restoreApprovedHowMeta(source: string) {
  // December 4 permits only this exact title/description pair in /how-it-works.
  const pairs = [
    ['    title: "How MySentry Works | MySentry",', '    title: "How MySentry Works | Setup, Alerts and Response",'],
    ['    description: "See how MySentry handles emergency alerts, safety checks, fall and crash detection, and 24/7 professional monitoring using compatible devices you already own.",', '    description: "Set up supported devices, permissions and contacts. Understand MySentry alerts, Family GPS and incident-based professional monitoring before you rely on them.",'],
  ];
  const entry = `  "/how-it-works": {\n${pairs.map(([current]) => current).join("\n")}\n  },`;
  expect(source.split(entry)).toHaveLength(2);
  const original = before("shared/seo/route-meta.ts");
  for (const [current, baselineValue] of pairs) {
    expect(source.split(current)).toHaveLength(2);
    expect(original.split(baselineValue)).toHaveLength(2);
    source = source.replace(current, baselineValue);
  }
  return source;
}

function restoreApprovedNurseMeta(source: string) {
  // December 3 permits exactly these two literals, in the /nurses entry only.
  const pairs = [
    ['    title: "Personal Safety for Homecare and Hospital Nurses",', '    title: "When you\'re alone on a visit, who do you reach?",'],
    ['    description: "Panic alerts, safety check-ins, trusted contacts and professional monitoring for homecare and hospital nurses. Explore MySentry with Power Up Nursing.",', '    description: "Personal safety backup for nurses on solo visits, busy units and the trip home, alongside workplace procedures.",'],
  ];
  const entry = `  "/nurses": {\n${pairs.map(([current]) => current).join("\n")}\n  },`;
  expect(source.split(entry)).toHaveLength(2);
  const original = before("shared/seo/route-meta.ts");
  for (const [current, baselineValue] of pairs) {
    expect(source.split(current)).toHaveLength(2);
    expect(original.split(baselineValue)).toHaveLength(2);
    source = source.replace(current, baselineValue);
  }
  return source;
}

describe("December 2 owner-approved expanded PEACE homepage", () => {
  it("retains the exact original hero H1 and all original header/footer bytes", () => {
    for (const tag of ["h1", "header", "footer"]) expect(blocks(home, tag)).toEqual(blocks(old, tag));
    expect(text(blocks(home, "h1")[0])).toBe("Never Face an Emergency Alone.");
  });
  it("preserves initial SEO head tags, Meta verification, store links and existing shell navigation", () => {
    const metadata = (source: string) => (source.match(/<(?:meta|title|link)\b[^>]*>(?:[^<]*<\/title>)?/g) || []).filter(tag => !tag.includes("preload"));
    expect(metadata(home)).toEqual(metadata(old));
    expect(home.match(/name="facebook-domain-verification"/g)).toHaveLength(1);
    for (const url of ["https://apps.apple.com/us/app/mysentry-safety-health/id6740518837", "https://play.google.com/store/apps/details?id=com.eagleeye.mysentry", "https://ring.com/appstore/mysentry?q=mysen"]) {
      expect(home.split(`href="${url}"`).length).toBe(old.split(`href="${url}"`).length);
    }
  });
  it("places the universal problem and everyday empathy before audience and integrated service, with monitoring before app stories", () => {
    const ids = ["home", "problem", "everyday", "people", "intro", "monitoring", "app", "family-gps", "ring", "support", "pricing", "faq", "get-started"];
    const positions = ids.map(id => main.indexOf(`id="${id}"`));
    expect(positions.every(position => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(main).toContain("What if you cannot");
    expect(main).toContain("An alert is only");
  });
  it("has five distinct audience controls with real specific audience destinations", () => {
    expect(main.match(/data-go-aud="\d"/g)).toHaveLength(5);
    expect(main).toContain('aria-label="Choose your situation"');
    for (const href of ["/seniors", "/safety-for/aging-parents", "/families", "/use-cases/safety-app-for-women", "/safety-for/phone-and-watch-owners"]) expect(main).toContain(`href="${href}"`);
    for (let i = 0; i < 5; i++) expect(main).toContain(`aria-controls="audience-story-${i}"`);
  });
  it("covers the ten requested feature topics while marking held Secure Route availability explicitly", () => {
    const entries = [...main.matchAll(/data-feature="([^"]+)"/g)].map(match => match[1]);
    expect(entries).toEqual(["Panic Alarm", "Fall Detection", "Crash Detection", "Family GPS", "Health Monitoring", "Safety Check", "MeetSafe", "Automated Call", "Emergency Contacts", "Secure Route"]);
    expect(main).toContain("SECURE ROUTE · AVAILABILITY UNDER REVIEW");
    expect(main).toContain("Secure Route is not confirmed as available.");
    expect(main).not.toContain('href="/features/secure-route"');
  });
  it("retains exactly the original unique transparent app mockup image tags, not generated replacement screens", () => {
    const mockups = (html: string) => (html.match(/<img\b[^>]*>/g) || []).filter(tag => /data-original-src="[^"]*(?:mockup|hero-mysentry-app-composite|automated_call|emergency-contacts|ring-section)/.test(tag));
    expect(mockups(home)).toEqual(mockups(old));
    const ids = (source: string) => [...source.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    const idList = ids(main);
    expect(new Set(idList).size).toBe(idList.length);
  });
  it("preserves every existing style block and uses no new blocking stylesheet or library", () => {
    for (const style of blocks(old, "style")) expect(blocks(home, "style")).toContain(style);
    const added = blocks(home, "style").filter(style => !blocks(old, "style").includes(style));
    expect(added).toHaveLength(1);
    expect(added[0]).toContain('id="homepage-peace-expansion"');
    expect(() => postcss.parse(added[0].replace(/<style[^>]*>|<\/style>/g, ""))).not.toThrow();
    expect(added[0]).toContain("prefers-reduced-motion:reduce");
    expect(home.match(/<link\b[^>]*rel="stylesheet"[^>]*>/g)).toEqual(old.match(/<link\b[^>]*rel="stylesheet"[^>]*>/g));
  });
  it("provides native keyboard controls, inert inactive copy and motion-aware direct feature navigation", () => {
    for (const key of ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End", "Enter"]) expect(controls).toContain(`'${key}'`);
    expect(controls).toContain("keyboard || reduced.matches ? 'instant' : 'smooth'");
    expect(controls).not.toMatch(/fetch\(|sendBeacon|geolocation|localStorage|sessionStorage/);
    expect(home).toContain("e.inert=!active");
    expect(home).toContain("e.inert=n!==i");
    expect(home).toContain('role="group" aria-label="Choose an app story"');
    expect(home).toContain(".peace-scene-controls{z-index:4;pointer-events:auto;");
    expect(main).toContain("Add up to five trusted emergency contacts. Set sharing permissions and agree who responds before an alert.");
  });
  it("keeps Family GPS illustrative and separate from emergency monitoring, with no actual location requests", () => {
    expect(main.match(/data-home-gps-demo="true"/g)).toHaveLength(1);
    for (const phrase of ["Illustrative, not an app screen", "last reported location", "update time", "Only the Family Admin", "The first reported position is not an arrival", "Zone events never trigger Panic, 911, monitoring or Ring."]) expect(main.toLowerCase()).toContain(phrase.toLowerCase());
    expect(read("client/public/mysentry-family-gps-demo.0759800318d4.js")).toBe(before("client/public/mysentry-family-gps-demo.0759800318d4.js"));
  });
  it("does not introduce unsupported trial, silence override, shipping Ikarya, guaranteed response or medical promises", () => {
    const copy = text(main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ""));
    expect(copy).not.toMatch(/\b(?:can|eligible)\b|[\u2013\u2014]/i);
    expect(copy).not.toMatch(/no credit card|try[^.]{0,35}7.days|rapid response|guaranteed help|diagnoses|prevents emergencies|silent.mode override/i);
    expect(copy).toContain("Ikarya Watch: Coming Soon.");
    expect(copy).toContain("not continuous surveillance");
    expect(copy).toContain("Call 911");
    expect(copy).toContain("View Ring pricing");
    expect(copy).toContain("billing unit and applicable taxes");
    expect(copy).not.toContain("4.99");
  });
  it("keeps the actual YouTube player click-only with its controls and direct watch fallback", () => {
    expect(blocks(home, "script").find(script => script.includes("youtube-nocookie.com/embed"))).toBe(blocks(old, "script").find(script => script.includes("youtube-nocookie.com/embed")));
    expect(home).toContain('href="https://www.youtube.com/watch?v=7eT5sQQgsm8"');
    expect(home).not.toContain("autoplay=1");
  });
  it("leaves How It Works, renderer, shared styles and protected infrastructure untouched after the eight-ICP copy approval", () => {
    // December 2: the owner authorized PEACE copy changes to eight ICP data owners.
    // Their structures/assets/destinations are now guarded in icpPeaceContent.test.ts.
    const files = ["client/src/data/campaign/how-it-works.ts"];
    files.push("client/src/components/campaign/CampaignPage.tsx", "client/src/components/campaign/CampaignScenes.tsx", "client/src/components/campaign/campaign.css", "client/src/preview/HomepageMockups.tsx", "Dockerfile", "package.json", "pnpm-lock.yaml", "client/src/index.css", "shared/seo/route-meta.ts");
    for (const file of files) {
      const actual = file === "shared/seo/route-meta.ts" ? restoreApprovedNurseMeta(restoreApprovedHowMeta(read(file))) : read(file);
      expect(actual, file).toBe(before(file));
    }
    expect(execFileSync("git", ["ls-tree", "--name-only", baseline, ".dockerignore"], { cwd: root, encoding: "utf8" }).trim()).toBe("");
    expect(existsSync(path.join(root, ".dockerignore"))).toBe(false);
  });
});
