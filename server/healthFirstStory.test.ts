import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { SENIORS_V6_HTML } from "../shared/seniors-v6";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { NURSES_V15_HTML } from "../shared/nurses-v15";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
import { ROUTE_META } from "../shared/seo/route-meta";
const read = (p: string) => fs.readFileSync(p, "utf8");
const text = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const home = read("client/public/mysentry-homepage-v14.html");
describe("December 20 approved health-first website story", () => {
  it("preserves the homepage promise and adds all five audience paths", () => {
    expect(text(home)).toMatch(/Never\s+face\s+an\s+emergency\s+alone\./i);
    for (const label of ["Who are you protecting today?", "My parent", "My family", "Myself", "My patients and me", "My Ring home"]) expect(home).toContain(label);
    for (const href of ["/seniors", "/families", "/females", "/nurses", "/integrations/ring"]) expect(home).toContain(`href="${href}"`);
    expect(home.indexOf('id="who"')).toBeLessThan(home.indexOf('id="overview"'));
    expect(home).toContain("hero-people-photo");
    expect(home).not.toContain("viewbox=");
  });
  it.each([
    [SENIORS_V6_HTML, "Mom lives alone. Help should not wait until morning."],
    [FAMILY_V4_HTML, "You care for your kids and your parents. Who has backup for everyone?"],
    [NURSES_V15_HTML, "Who protects the nurse? You protect everyone else."],
  ])("keeps an audience-specific hero and regular commercial terms", (html, heading) => {
    expect(text(html)).toContain(heading);
    for (const token of ["$15", "$144", "$30", "$288", "Start 7-Day Free Trial"]) expect(html).toContain(token);
    expect(html).toMatch(/included in all paid plans/i);
    expect(html).not.toMatch(/\$(?:10|20)(?:\/|<|\s|\.)/);
    expect(html).not.toMatch(/[\u2013\u2014]/);
  });
  it("makes health the first post-hero section on family and senior pages", () => {
    for (const html of [SENIORS_V6_HTML, FAMILY_V4_HTML]) {
      const ids = [...html.matchAll(/<section[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
      expect(ids.slice(0,2)).toEqual(["hero", "health"]);
    }
  });
  it("retains distinct women URLs with route-managed metadata", () => {
    expect(read("client/src/pages/use-cases/SafetyAppForWomen.tsx")).toContain('from "../Females"');
    expect(read("client/src/pages/Females.tsx")).toContain("<SEO />");
    for (const route of ["/females", "/use-cases/safety-app-for-women"]) expect(ROUTE_META[route].title).toContain("Out on Your Own");
  });
  it("keeps honest trial navigation separate from paid checkout", () => {
    const pricing = read("client/src/pages/Pricing.tsx");
    expect(pricing).toContain('href="/download"');
    expect(pricing).toContain("Start 7-Day Free Trial");
    expect(pricing).toContain("Choose this plan");
    expect(pricing).toContain("getSignupUrl(");
    expect(pricing).toContain("getEnterpriseSignupUrl(");
    expect(pricing).toContain("6 people total");
  });
  it("explains supported alert review and preserves emergency limitations", () => {
    expect(HOW_IT_WORKS_V14_HTML).toContain("Your health first.");
    expect(HOW_IT_WORKS_V14_HTML).toContain("included in all paid plans");
    expect(HOW_IT_WORKS_V14_HTML).toContain("does not replace emergency services or medical advice");
    expect(HOW_IT_WORKS_V14_HTML).toContain("up to five emergency contacts");
    expect(HOW_IT_WORKS_V14_HTML).not.toContain("eligible alerts");
  });
  it("preserves the historical Ring announcement byte-for-byte and adds only an outside note", () => {
    const p = "shared/seo/exact-ring-press-release.ts";
    expect(read(p)).toBe(execFileSync("git", ["show", `HEAD:${p}`], {encoding:"utf8"}));
    expect(read("client/src/pages/BlogPost.tsx")).toContain('aria-label="Current service terms"');
  });
  it("removes monitoring plan ambiguity from shared campaign copy", () => {
    for (const name of fs.readdirSync("client/src/data/campaign").filter(n => n.endsWith(".ts"))) {
      expect(read(`client/src/data/campaign/${name}`)).not.toMatch(/plan-included|on plans that include it|when included in your plan|where your plan includes it/i);
    }
    expect(ROUTE_META["/nurses"].description).not.toContain("$10");
  });
});
