import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { FREE_TRIAL_SIGNUP_URL } from "../shared/plan-signup";
import { ROUTE_META } from "../shared/seo/route-meta";
import { FAMILY_GPS_FEATURE_HTML } from "../shared/family-gps";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
import { APPROVED_PAGE_HTML } from "../shared/website-20261230/pages";
import { PUBLIC_HEADER_HTML } from "../client/src/components/public-shell/publicShellMarkup";
import { resolveMeta } from "./seo/resolve-meta";
import { renderSeoHtml } from "./seo/render-seo-html";

const expected = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";
const baseline = "c8db93d3cc6cd514a17397212401616451cfe50e";
const template = '<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>';
const cardPattern = /<article\b[^>]*class="[^"]*\b(?:price-card|plan|hp-plan)\b[^"]*"[^>]*>[\s\S]*?<\/article>/g;
const anchorPattern = /<a\b[^>]*>[\s\S]*?<\/a>/g;
const read = (file: string) => readFileSync(file, "utf8");
const previous = (file: string) => execFileSync("git", ["show", `${baseline}:${file}`], { encoding: "utf8" });
function generalTrials(html: string) {
  return [...html.replace(cardPattern, "").matchAll(anchorPattern)].map(match => match[0])
    .filter(anchor => anchor.replace(/<[^>]+>/g, "").trim().startsWith("Start Your 7-Day Free Trial"));
}
function decode(source: string) {
  const match = source.match(/export const \w+ = ("(?:[^"\\]|\\.)*");/);
  if (!match) throw new Error("Missing serialized shared page");
  return JSON.parse(match[1]) as string;
}
const sharedPages: Record<string, string> = {
  ...APPROVED_PAGE_HTML,
  "/features/family-gps": FAMILY_GPS_FEATURE_HTML,
  "/families": FAMILY_V4_HTML,
  "/use-cases/family-safety-app": FAMILY_V4_HTML,
  "/seniors": SENIORS_V6_HTML,
  "/nurses": NURSES_V15_HTML,
  "/how-it-works": HOW_IT_WORKS_V14_HTML,
  "/": read("client/public/mysentry-homepage-v14.html"),
};

describe("owner-designated global trial signup links", () => {
  it("uses the exact Family monthly signup URL and updates the source-derived public header", () => {
    expect(FREE_TRIAL_SIGNUP_URL).toBe(expected);
    expect(PUBLIC_HEADER_HTML).toContain(`class="header-cta" href="${expected}">Start Your 7-Day Free Trial`);
    expect(PUBLIC_HEADER_HTML).not.toContain('class="header-cta" href="/get"');
  });

  it.each(Object.entries(sharedPages))("points every nonpricing trial on %s to the exact destination", (_path, html) => {
    for (const anchor of generalTrials(html)) expect(anchor).toContain(`href="${expected}"`);
  });

  it.each(Object.keys(ROUTE_META).filter(path => path !== "/"))("renders the correct global trial header in initial HTML on %s", async path => {
    const html = renderSeoHtml(template, await resolveMeta(path, "https://mysentry.ai"));
    expect(html).toContain(`class="header-cta" href="${expected}">Start Your 7-Day Free Trial`);
    for (const anchor of generalTrials(html)) expect(anchor).toContain(`href="${expected}"`);
  });

  it.each(["shared/family-v4.ts", "shared/seniors-v6.ts", "shared/nurses-v15.ts", "shared/how-it-works-v14.ts"])("changes only nonpricing trial hrefs, with every existing card preserved in %s", file => {
    const before = decode(previous(file));
    const after = decode(read(file));
    expect([...after.matchAll(cardPattern)].map(match => match[0])).toEqual([...before.matchAll(cardPattern)].map(match => match[0]));
    let normalized = after;
    for (const anchor of generalTrials(after)) normalized = normalized.replace(anchor, anchor.replace(`href="${expected}"`, 'href="/get"'));
    expect(normalized).toBe(before);
  });

  it("changes only general trial hrefs in the homepage and preserves both paid cards and the separate Ring card", () => {
    const file = "client/public/mysentry-homepage-v14.html";
    const before = previous(file);
    const after = read(file);
    expect([...after.matchAll(cardPattern)].map(match => match[0])).toEqual([...before.matchAll(cardPattern)].map(match => match[0]));
    let normalized = after;
    for (const anchor of generalTrials(after)) normalized = normalized.replace(anchor, anchor.replace(`href="${expected}"`, 'href="/get"'));
    expect(normalized).toBe(before);
  });

  it.each(["Dockerfile", "package.json", "pnpm-lock.yaml", "shared/website-20261230/pricing.ts", "client/public/homepage-plan-signup.20261231.js", "shared/smart-get.ts"])("leaves protected pricing, install and build behavior unchanged in %s", file => {
    expect(read(file)).toBe(previous(file));
  });
});
