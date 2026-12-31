import { readFileSync, existsSync } from "node:fs";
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
function assertProtectedTemplateFields(before: string, after: string) {
  const cards = (html: string) => [...html.matchAll(cardPattern)].map(match => match[0]);
  expect(cards(after)).toHaveLength(cards(before).length);
  // The authorized price/banner change does not authorize changing any paid-card link.
  const paidAnchors = (html: string) => cards(html).flatMap(card => [...card.matchAll(anchorPattern)].map(match => match[0]));
  expect(paidAnchors(after)).toEqual(paidAnchors(before));
  const ringCards = (html: string) => cards(html).filter(card => /Ring/i.test(card) && !/Individual|Family/.test(card));
  expect(ringCards(after)).toEqual(ringCards(before));
  // Normalize only the independently authorized general-trial href change.
  const normalizedAnchors = (html: string) => [...html.matchAll(anchorPattern)].map(match => {
    const anchor = match[0];
    return generalTrials(html).includes(anchor) ? anchor.replace(`href="${expected}"`, 'href="/get"') : anchor;
  });
  expect(normalizedAnchors(after)).toEqual(normalizedAnchors(before));
  const media = (html: string) => [...html.matchAll(/<(?:img|video|source)\b[^>]*>/g)].map(match => match[0]);
  expect(media(after)).toEqual(media(before));
  // Keep complete non-hero/non-pricing sections locked, not obsolete prices or banner markup.
  const sections = (html: string) => [...html.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(match => match[0])
    .filter(section => !/class="[^"]*(?:hero|pricing)/.test(section) && !/id="(?:hero|plans|pricing)"/.test(section)
      && !/\$(?:10|15|20|30|120|144|180|240|288|360)\b|year-end-offer|mysentry-pricing-offer/.test(section))
    .map(section => {
      let normalized = section.replace(/<span class="mysentry-offer-label">Monthly: 33% off until December 31<\/span>/g, "");
      for (const anchor of generalTrials(section)) normalized = normalized.replace(anchor, anchor.replace(`href="${expected}"`, 'href="/get"'));
      return normalized;
    });
  expect(sections(after)).toEqual(sections(before));
}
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

  it.each(["shared/family-v4.ts", "shared/seniors-v6.ts", "shared/nurses-v15.ts", "shared/how-it-works-v14.ts"])("preserves paid signup anchors, Ring cards, media and nonpricing sections in %s", file => {
    const before = decode(previous(file));
    const after = decode(read(file));
    assertProtectedTemplateFields(before, after);
  });

  it("preserves homepage paid signup anchors and the separate unchanged Ring card", () => {
    const file = "client/public/mysentry-homepage-v14.html";
    const before = previous(file);
    const after = read(file);
    assertProtectedTemplateFields(before, after);
  });

  it.each(["Dockerfile", "package.json", "pnpm-lock.yaml", "client/public/homepage-plan-signup.20261231.js", "shared/smart-get.ts"])("leaves protected install, signup and build behavior unchanged in %s", file => {
    expect(read(file)).toBe(previous(file));
  });

  it("does not introduce a Docker ignore file", () => {
    expect(existsSync(".dockerignore")).toBe(false);
  });
});
