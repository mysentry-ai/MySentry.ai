import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import path from "node:path";
import seniors from "../client/src/data/campaign/seniors";
import agingParents from "../client/src/data/campaign/aging-parents";
import families from "../client/src/data/campaign/families";
import women from "../client/src/data/campaign/women";
import nurses from "../client/src/data/campaign/nurses";
import employers from "../client/src/data/campaign/employers";
import ring from "../client/src/data/campaign/ring";
import phoneWatch from "../client/src/data/campaign/phone-watch";
const root = path.resolve(import.meta.dirname, "..");
const base = "2c4fd837f1a76ce82c103fcb4409bc4177895835";
const read = (p: string) => readFileSync(path.join(root, p), "utf8");
const before = (p: string) => execFileSync("git", ["show", `${base}:${p}`], { cwd: root, encoding: "utf8" });
const items = [{id:"seniors",page:seniors},{id:"aging-parents",page:agingParents},{id:"families",page:families},{id:"women",page:women},{id:"nurses",page:nurses},{id:"employers",page:employers},{id:"ring",page:ring},{id:"phone-watch",page:phoneWatch}];
function load(source: string) {
  const exports = {} as any;
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports });
  return exports.default;
}
// Only existing displayed wording slots may vary. Array counts, property presence,
// metadata, features, media, actions' hrefs, IDs and interaction structure stay exact.
function protectedShape(value: any, trail: string[] = []): any {
  if (Array.isArray(value)) return value.map((v, i) => protectedShape(v, [...trail, String(i)]));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, protectedShape(v,[...trail,k])]));
  const key = trail.at(-1);
  const visual = trail.includes("image") || trail.includes("mockup");
  const copy = !visual && ((trail.length > 1 && ["kicker","title","text","note","question","answer","label"].includes(key || "")) || trail.includes("proof"));
  return copy ? "<approved-copy-slot>" : value;
}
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
describe("December 2 eight-ICP PEACE content implementation", () => {
  it.each(items)("$id changes visible problem and closing copy, not layout or destinations", ({id,page}) => {
    const original = load(before(`client/src/data/campaign/${id}.ts`));
    // These existing sections lacked a lead. Allow only the short PEACE lead
    // needed to expose three problems or connect a routine to its outcome.
    const newLeadSlots: Record<string, number[]> = { "aging-parents": [0,1,3,5], nurses: [0,4,5] };
    for (const index of newLeadSlots[id] || []) original.sections[index].text = "<approved-copy-slot>";
    expect(protectedShape(page)).toEqual(protectedShape(original));
    expect(page.sections[0].text).not.toBe(original.sections[0].text);
    const closing = (p: typeof page) => [p.sections.at(-1)?.title,p.sections.at(-1)?.text,p.sections.at(-1)?.kicker].join(" ");
    expect(closing(page)).not.toBe(closing(original));
    expect(page.sections[0].text!.split(/\s+/).length).toBeLessThanOrEqual(60);
    expect(page.sections.find(section => section.interaction === "stories")?.cards).toHaveLength(3);
    expect(page.sections[0].text).not.toMatch(/MySentry|Panic Alarm|MeetSafe|24\/7/);
    expect(JSON.stringify(page)).not.toMatch(/\b(?:can|eligible)\b|[\u2013\u2014]/i);
  });
  it("keeps homepage, How It Works, shared visuals/motion and SEO bytes exact except the approved nurses metadata", () => {
    for (const file of ["client/public/mysentry-homepage-v17.html","client/public/mysentry-homepage-peace.20261202.js","client/src/data/campaign/how-it-works.ts","client/src/components/campaign/CampaignPage.tsx","client/src/components/campaign/CampaignScenes.tsx","client/src/components/campaign/FamilyGpsDemo.tsx","client/src/components/campaign/campaign.css","shared/seo/route-meta.ts","Dockerfile","package.json","pnpm-lock.yaml","client/src/index.css"]) {
      const actual = file === "shared/seo/route-meta.ts" ? restoreApprovedNurseMeta(restoreApprovedHowMeta(read(file))) : read(file);
      expect(actual, file).toBe(before(file));
    }
  });
  it("keeps Pricing callers unchanged and the scoped employer message resets consistently", () => {
    for (const file of ["client/src/pages/Pricing.tsx","client/src/pages/PricingLegacy.tsx"]) expect(read(file)).toBe(before(file));
    const modal = read("client/src/components/EmployerDemoModal.tsx");
    expect(modal).toContain("incidentAlertCopy = false");
    expect(modal.match(/message: initialMessage/g)).toHaveLength(2);
    expect(modal).toContain("Named follow-up owner and backup");
    expect(modal).toContain("Employer safety duties remain.");
  });
});
