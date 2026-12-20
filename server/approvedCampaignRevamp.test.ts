import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import postcss from "postcss";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CampaignPageData, CampaignVisual } from "../client/src/components/campaign/types";
import { ROUTE_META } from "../shared/seo/route-meta";
import agingParents from "../client/src/data/campaign/aging-parents";
import seniors from "../client/src/data/campaign/seniors";
import ring from "../client/src/data/campaign/ring";
import nurses from "../client/src/data/campaign/nurses";
import families from "../client/src/data/campaign/families";
import women from "../client/src/data/campaign/women";
import phoneWatch from "../client/src/data/campaign/phone-watch";
import employers from "../client/src/data/campaign/employers";
import howItWorks from "../client/src/data/campaign/how-it-works";

// Isolate layout/analytics/forms, not campaign content or the existing image delivery.
// Rendering and callback inspection never send a lead, mutation, or real form.
const seoSpy = vi.hoisted(() => vi.fn());
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => createElement("main", null, children) }));
vi.mock("@/components/SEO", () => ({ default: (props: any) => { seoSpy(props); return null; } }));
vi.mock("@/components/EmployerDemoModal", () => ({ default: ({ isOpen }: any) => createElement("aside", { "data-demo-open": String(isOpen) }) }));
vi.mock("@/lib/metaPixel", () => ({ trackLeadEvent: vi.fn() }));
beforeEach(() => { vi.stubGlobal("React", React); seoSpy.mockClear(); });
afterEach(() => vi.unstubAllGlobals());

const root = path.resolve(import.meta.dirname, "..");
const BASE = "27fe1a42fea21162430f96f97f7c387126cde616";
const approvedProblems: Record<string, { problem_id: string; tier: string }[]> = {
  "01": [
    {
      "problem_id": "01-01",
      "tier": "Primary"
    },
    {
      "problem_id": "01-04",
      "tier": "Primary"
    },
    {
      "problem_id": "01-11",
      "tier": "Primary"
    },
    {
      "problem_id": "01-02",
      "tier": "Secondary"
    },
    {
      "problem_id": "01-03",
      "tier": "Secondary"
    }
  ],
  "02": [
    {
      "problem_id": "02-01",
      "tier": "Primary"
    },
    {
      "problem_id": "02-03",
      "tier": "Primary"
    },
    {
      "problem_id": "02-04",
      "tier": "Primary"
    },
    {
      "problem_id": "02-08",
      "tier": "Secondary"
    },
    {
      "problem_id": "02-12",
      "tier": "Secondary"
    }
  ],
  "03": [
    {
      "problem_id": "03-01",
      "tier": "Primary"
    },
    {
      "problem_id": "03-02",
      "tier": "Primary"
    },
    {
      "problem_id": "03-03",
      "tier": "Primary"
    },
    {
      "problem_id": "03-06",
      "tier": "Secondary"
    },
    {
      "problem_id": "03-09",
      "tier": "Secondary"
    }
  ],
  "04": [
    {
      "problem_id": "04-01",
      "tier": "Primary"
    },
    {
      "problem_id": "04-03",
      "tier": "Primary"
    },
    {
      "problem_id": "04-04",
      "tier": "Primary"
    },
    {
      "problem_id": "04-02",
      "tier": "Secondary"
    },
    {
      "problem_id": "04-10",
      "tier": "Secondary"
    }
  ],
  "05": [
    {
      "problem_id": "05-01",
      "tier": "Primary"
    },
    {
      "problem_id": "05-02",
      "tier": "Primary"
    },
    {
      "problem_id": "05-04",
      "tier": "Primary"
    },
    {
      "problem_id": "05-03",
      "tier": "Secondary"
    },
    {
      "problem_id": "05-09",
      "tier": "Secondary"
    }
  ],
  "06": [
    {
      "problem_id": "06-01",
      "tier": "Primary"
    },
    {
      "problem_id": "06-02",
      "tier": "Primary"
    },
    {
      "problem_id": "06-11",
      "tier": "Primary"
    },
    {
      "problem_id": "06-04",
      "tier": "Secondary"
    },
    {
      "problem_id": "06-07",
      "tier": "Secondary"
    }
  ],
  "07": [
    {
      "problem_id": "07-01",
      "tier": "Primary"
    },
    {
      "problem_id": "07-02",
      "tier": "Primary"
    },
    {
      "problem_id": "07-03",
      "tier": "Primary"
    },
    {
      "problem_id": "07-05",
      "tier": "Secondary"
    },
    {
      "problem_id": "07-07",
      "tier": "Secondary"
    }
  ],
  "08": [
    {
      "problem_id": "08-01",
      "tier": "Primary"
    },
    {
      "problem_id": "08-02",
      "tier": "Primary"
    },
    {
      "problem_id": "08-10",
      "tier": "Primary"
    },
    {
      "problem_id": "08-05",
      "tier": "Secondary"
    },
    {
      "problem_id": "08-06",
      "tier": "Secondary"
    }
  ]
};
const read = (file: string) => readFileSync(path.resolve(root, file), "utf8");
const json = (file: string) => JSON.parse(read(file));
const head = (file: string) => execFileSync("git", ["show", `${BASE}:${file}`], { cwd: root, encoding: "utf8" });
const hash = (file: string) => createHash("sha256").update(readFileSync(path.resolve(root, file))).digest("hex");
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const blocks = (html: string, tag: string) => html.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi")) || [];
const tags = (html: string, tag: string) => html.match(new RegExp(`<${tag}\\b[^>]*>`, "gi")) || [];
const attr = (tag: string, name: string) => tag.match(new RegExp(`(?:^|\\s)${name}=["']([^"']*)["']`))?.[1];
const copy = (page: CampaignPageData) => [page.hero.kicker, page.hero.title, page.hero.text, page.hero.note, ...page.sections.flatMap(section => [section.kicker, section.title, section.text, section.note, ...(section.cards || []).flatMap(card => [card.title, card.text, card.note]), ...(section.faqs || []).flatMap(faq => [faq.question, faq.answer])])].filter(Boolean).join(" ");
const problemIds = (page: CampaignPageData) => page.sections.flatMap(section => [section.problemId, ...(section.cards || []).map(card => card.problemId)]).filter((id): id is string => Boolean(id));
const actions = (page: CampaignPageData) => [page.hero.primaryAction, page.hero.secondaryAction, ...page.sections.flatMap(section => [section.action, section.secondaryAction, ...(section.cards || []).map(card => card.action)])].filter(action => action !== undefined);
const visuals = (page: CampaignPageData): CampaignVisual[] => [page.hero.image, page.hero.mockup, ...page.sections.flatMap(section => [section.image, ...(section.cards || []).map(card => card.image)])].filter((visual): visual is CampaignVisual => visual !== undefined);
const icps = [
  { page: agingParents, plan: "01", module: "aging-parents", wrapper: "safety-for/AgingParents", route: "/safety-for/aging-parents" },
  { page: seniors, plan: "02", module: "seniors", wrapper: "Seniors", route: "/seniors" },
  { page: ring, plan: "03", module: "ring", wrapper: "integrations/RingIntegration", route: "/integrations/ring" },
  { page: nurses, plan: "04", module: "nurses", wrapper: "Nurses", route: "/nurses" },
  { page: families, plan: "05", module: "families", wrapper: "Families", route: "/families" },
  { page: women, plan: "06", module: "women", wrapper: "use-cases/SafetyAppForWomen", route: "/use-cases/safety-app-for-women" },
  { page: phoneWatch, plan: "07", module: "phone-watch", wrapper: "safety-for/PhoneAndWatchOwners", route: "/safety-for/phone-and-watch-owners" },
  { page: employers, plan: "08", module: "employers", wrapper: "Employers", route: "/employers" },
];
const campaigns = [...icps, { page: howItWorks, plan: "", module: "how-it-works", wrapper: "HowItWorks", route: "/how-it-works" }];
const approvedRoutes = ["/", ...campaigns.map(item => item.route)];
const home = read("client/public/mysentry-homepage-v17.html");
const originalHome = head("client/public/mysentry-homepage-v17.html");
const performanceAssets = new Map<string, string>(json("shared/performance-artwork-manifest.json").assets.map((asset: { file: string; sha256: string }) => [`/performance-art/${asset.file}`, asset.sha256]));
const trackedFiles = new Set(execFileSync("git", ["ls-tree", "-r", "--name-only", BASE], { cwd: root, encoding: "utf8" }).trim().split("\n"));

function assetFile(src: string) {
  const candidates = [path.join(root, "client/public", src), path.join(root, "dist/public", src)];
  if (performanceAssets.has(src)) candidates.push(path.join("/tmp/mysentry-performance-art", path.basename(src)));
  const file = candidates.find(candidate => existsSync(candidate));
  expect(file, `existing local asset: ${src}`).toBeTruthy();
  return file!;
}

function routes(source: string) {
  const file = ts.createSourceFile("App.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const result = new Map<string, string>();
  function visit(node: ts.Node) {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      if (opening.tagName.getText(file) === "Route") {
        const route = opening.attributes.properties.find(property => ts.isJsxAttribute(property) && property.name.getText(file) === "path");
        if (route && ts.isJsxAttribute(route) && route.initializer && ts.isStringLiteral(route.initializer)) {
          expect(result.has(route.initializer.text), `duplicate App route ${route.initializer.text}`).toBe(false);
          result.set(route.initializer.text, node.getText(file));
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return result;
}

const wrapperModules: Record<string, () => Promise<{ default: React.ComponentType }>> = {
  "safety-for/AgingParents": () => import("../client/src/pages/safety-for/AgingParents"),
  Seniors: () => import("../client/src/pages/Seniors"),
  "integrations/RingIntegration": () => import("../client/src/pages/integrations/RingIntegration"),
  Nurses: () => import("../client/src/pages/Nurses"),
  Families: () => import("../client/src/pages/Families"),
  "use-cases/SafetyAppForWomen": () => import("../client/src/pages/use-cases/SafetyAppForWomen"),
  "safety-for/PhoneAndWatchOwners": () => import("../client/src/pages/safety-for/PhoneAndWatchOwners"),
  Employers: () => import("../client/src/pages/Employers"),
  HowItWorks: () => import("../client/src/pages/HowItWorks"),
};
async function renderWrapper(wrapper: string) {
  const { default: Page } = await wrapperModules[wrapper]();
  return renderToStaticMarkup(createElement(Page));
}

// December 3: only /nurses moved from the immutable campaign data to a custom page.
const nurseSectionIds = ["nurse-hero", "nurse-trust", "nurse-problem", "nurse-how", "nurse-features", "nurse-monitoring", "nurse-partnership", "nurse-testimonials", "nurse-privacy", "nurse-pricing", "nurse-faq", "nurse-final"];
const nurseMeta = {
  title: "Personal Safety for Homecare and Hospital Nurses",
  description: "Panic alerts, safety check-ins, trusted contacts and professional monitoring for homecare and hospital nurses. Explore MySentry with Power Up Nursing.",
};
function assertNurseJourney(html: string) {
  expect(tags(html, "section").map(tag => attr(tag, "id"))).toEqual(nurseSectionIds);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  expect(new Set(ids).size).toBe(ids.length);
  expect(blocks(html, "h1").map(text)).toEqual(["Panic alerts. Safety check-ins. Backup for your shift."]);
  expect(attr(tags(html, "section")[0], "aria-labelledby")).toBe("nurse-h1");
  expect(html).toContain('id="nurse-h1"');
  const hero = blocks(html, "section")[0];
  for (const phrase of ["For homecare and hospital nurses", "Power Up Nursing", "Download first. Trial availability and terms are shown in the app.", "Monitoring must be included and enabled.", "call 911 first when safe and able."]) expect(text(hero)).toContain(phrase);
  expect(blocks(hero, "a").filter(link => attr(tags(link, "a")[0], "class") === "campaign-button").map(text)).toEqual(["Start your trial ↗"]);
  expect(hero).toContain('href="#nurse-pricing"');
}
function assertNurseLinks(html: string) {
  const expected = ["/download", "#nurse-pricing", "/nurses/home-health", "/nurses/er-trauma", "/nurses/night-shift", "/nurses/travel-nurses", "/features/24-7-professional-monitoring", "/privacy", "/account-deletion", "/pricing#pricing-plans", "https://www.powerupnursing.com/", "https://www.powerupnursing.com/for-nurses", "https://www.cdc.gov/niosh/publications/hcp/numbered/2012-118.html", "https://www.osha.gov/healthcare/workplace-violence"];
  const links = tags(html, "a");
  expect([...new Set(links.map(tag => attr(tag, "href")))].sort()).toEqual([...expected].sort());
  const appRoutes = routes(read("client/src/App.tsx"));
  for (const link of links) {
    const href = attr(link, "href")!;
    if (href.startsWith("#")) expect(html).toContain(`id="${href.slice(1)}"`);
    else if (href.startsWith("/")) expect(appRoutes.has(href.split("#")[0]), href).toBe(true);
    else {
      expect(new URL(href).protocol).toBe("https:");
      expect(attr(link, "target")).toBe("_blank");
      expect(attr(link, "rel")?.split(/\s+/)).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
    }
  }
  expect(html).not.toContain('href="#demo"');
  expect(links.filter(link => attr(link, "href") === "/download")).toHaveLength(10);
  expect(links.filter(link => attr(link, "class") === "nurse-qr")).toHaveLength(2);
}

// December 4: /how-it-works uses supplied V14 markup, not the preserved campaign data.
const howSectionIds = ["overview", "activation", "escalation", "information", "monitoring", "devices", "ecosystem", "reviews", "setup"];
const howMeta = {
  title: "How MySentry Works | MySentry",
  description: "See how MySentry handles emergency alerts, safety checks, fall and crash detection, and 24/7 professional monitoring using compatible devices you already own.",
};
function assertHowJourney(html: string) {
  expect(tags(html, "section").map(tag => attr(tag, "id"))).toEqual(howSectionIds);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  expect(new Set(ids).size).toBe(ids.length);
  expect(blocks(html, "h1").map(text)).toEqual(["Your everyday devices. A complete safety service."]);
  expect(tags(html, "img")).toHaveLength(24); // Two existing shell logos complete the supplied 26 placements.
  expect(blocks(html, "dialog")).toHaveLength(1);
}
function assertHowLinks(html: string) {
  const expected = ["/integrations/ring", "/partners", "/privacy", "https://apps.apple.com/us/app/mysentry-safety-health/id6740518837", "https://apps.apple.com/us/app/mysentry-safety-health/id6740518837?platform=ipad", "https://play.google.com/store/apps/details?id=com.eagleeye.mysentry", "https://ring.com/appstore/mysentry"];
  const links = tags(html, "a");
  expect([...new Set(links.map(tag => attr(tag, "href")))].sort()).toEqual([...expected].sort());
  const appRoutes = routes(read("client/src/App.tsx"));
  for (const link of links) {
    const href = attr(link, "href")!;
    if (href.startsWith("/")) expect(appRoutes.has(href), href).toBe(true);
    else expect(new URL(href).protocol).toBe("https:");
  }
  expect(html).not.toContain('href="#demo"');
  const storeLinks = tags(blocks(html, "dialog")[0], "a").map(tag => attr(tag, "href"));
  expect(storeLinks).toEqual([expected[3], expected[5], expected[6]]);
}

describe("December 1 owner-approved campaign scope (supersedes old exact-source locks)", () => {
  it("has nine campaign exports plus standalone Home, ten registered routes, and matching metadata", () => {
    expect(readdirSync(path.join(root, "client/src/data/campaign")).filter(file => file.endsWith(".ts")).sort()).toEqual(campaigns.map(item => `${item.module}.ts`).sort());
    expect(new Set(approvedRoutes).size).toBe(10);
    const appRoutes = routes(read("client/src/App.tsx"));
    for (const route of approvedRoutes) {
      expect(appRoutes.has(route), route).toBe(true);
      expect(ROUTE_META[route]?.title, route).toBeTruthy();
      expect(ROUTE_META[route]?.description, route).toBeTruthy();
      expect(ROUTE_META[route]?.ogType || "website", route).toBe("website");
    }
    for (const { page, route, module, wrapper } of campaigns) {
      expect(page.route).toBe(route);
      if (route === "/nurses") {
        expect(ROUTE_META[route]).toEqual(nurseMeta);
        const source = read(`client/src/pages/${wrapper}.tsx`);
        for (const dependency of ["@/components/Layout", "@/components/SEO", "./nurses-landing.css"]) expect(source).toContain(dependency);
        expect(source).not.toContain("@/data/campaign/nurses");
        expect(source).not.toContain("<CampaignPage");
      } else if (route === "/how-it-works") {
        expect(ROUTE_META[route]).toEqual(howMeta);
        const source = read(`client/src/pages/${wrapper}.tsx`);
        for (const dependency of ["@/components/Layout", "@/components/SEO", "@shared/how-it-works-v14", "./how-it-works-v14.css", "./how-it-works-v14.controller"]) expect(source).toContain(dependency);
        expect(source).not.toContain("@/data/campaign/how-it-works");
        expect(source).not.toContain("<CampaignPage");
      } else {
        expect(ROUTE_META[route]).toMatchObject({ title: page.title, description: page.description });
        expect(read(`client/src/pages/${wrapper}.tsx`)).toContain(`@/data/campaign/${module}`);
      }
    }
    expect(read("client/src/pages/Home.tsx")).toContain("window.location.replace");
    for (const file of ["server/_core/vite.ts", "server/_core/serve-static.ts"]) expect(read(file)).toContain("mysentry-homepage-v14.html");
  });

  it("adds only the two approved App routes against HEAD and preserves all prior route definitions", () => {
    const before = routes(head("client/src/App.tsx"));
    const after = routes(read("client/src/App.tsx"));
    expect([...after.keys()].filter(route => !before.has(route)).sort()).toEqual(["/safety-for/aging-parents", "/safety-for/phone-and-watch-owners"]);
    for (const [route, definition] of before) expect(after.get(route), route).toBe(definition);
    expect(after.get("/ring")).toContain('to="/integrations/ring"');
    expect([...after.keys()].filter(route => route.startsWith("/nurses/"))).toHaveLength(4);
  });

  it.each(campaigns)("$route renders its approved hero and section journey, with unique anchors", async ({ page, wrapper }) => {
    expect(page.sections).toHaveLength(6);
    expect(page.sections.length + 1).toBeLessThanOrEqual(7);
    expect(new Set(page.sections.map(section => section.id)).size).toBe(6);
    const html = await renderWrapper(wrapper);
    if (wrapper === "Nurses") {
      assertNurseJourney(html);
      const { nurseFaqs } = await import("../client/src/pages/Nurses");
      expect(nurseFaqs.map(faq => faq.question)).toEqual(["Is MySentry for homecare nurses or hospital nurses?", "What happens when I trigger a Panic Alarm?", "Is someone watching or listening to my whole shift?", "Does a missed MeetSafe check-in automatically call 911?", "Do I need a smartwatch?", "May I use it around patients?", "What are the nurse trial and pricing terms?"]);
      expect(blocks(html, "details")).toHaveLength(7);
      nurseFaqs.forEach((faq, index) => {
        const detail = blocks(html, "details")[index];
        expect(text(blocks(detail, "summary")[0])).toBe(`${faq.question} +`);
        expect(text(blocks(detail, "p")[0])).toBe(faq.answer);
      });
      expect(seoSpy).toHaveBeenCalledTimes(1);
      expect(seoSpy.mock.calls[0][0]).toEqual({ schema: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: nurseFaqs.map(faq => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) } });
    } else if (wrapper === "HowItWorks") {
      assertHowJourney(html);
      expect(seoSpy).toHaveBeenCalledTimes(1);
    } else {
      expect(blocks(html, "h1")).toHaveLength(1);
      expect(text(blocks(html, "h1")[0])).toBe(page.hero.title);
      expect(tags(html, "section")).toHaveLength(7);
      for (const section of page.sections) expect(html).toContain(`id="${section.id}"`);
      for (const id of new Set(problemIds(page))) expect(html).toContain(`data-problem-id="${id}"`);
    }
  });

  it.each(icps)("$route retains 3–4 key features and the five approved ICP problems", ({ page, plan }) => {
    expect(page.keyFeatures.length).toBeGreaterThanOrEqual(3);
    expect(page.keyFeatures.length).toBeLessThanOrEqual(4);
    expect(new Set(page.keyFeatures).size).toBe(page.keyFeatures.length);
    expect(copy(page)).not.toMatch(/\b(?:can|eligible)\b|[\u2013\u2014]/i);
    const approved = approvedProblems[plan];
    expect(approved.filter(problem => problem.tier === "Primary")).toHaveLength(3);
    expect(approved.filter(problem => problem.tier === "Secondary")).toHaveLength(2);
    expect([...new Set(problemIds(page))].sort()).toEqual(approved.map(problem => problem.problem_id).sort());
  });

  it("places employer primary-setting problems before the main solution section", () => {
    const approved = approvedProblems["08"];
    const solutionIndex = employers.sections.findIndex(section => section.layout === "features");
    expect(solutionIndex).toBeGreaterThan(0);
    const precedingIds = employers.sections.slice(0, solutionIndex).flatMap(section => section.cards || []).map(card => card.problemId);
    for (const problem of approved.filter(problem => problem.tier === "Primary")) expect(precedingIds).toContain(problem.problem_id);
  });

  it.each(campaigns)("$route uses existing local assets and does not repeat a mockup (including file aliases)", ({ page }) => {
    const mockups: string[] = [];
    for (const visual of visuals(page)) {
      expect(visual.src).toMatch(/^\/(?:assets|images|performance-art)\//);
      expect(visual.src).not.toContain("..");
      expect(performanceAssets.has(visual.src) || trackedFiles.has(`client/public${visual.src}`), visual.src).toBe(true);
      expect(visual.alt.trim(), visual.src).not.toBe("");
      const file = assetFile(visual.src);
      expect(statSync(file).size, visual.src).toBeGreaterThan(0);
      if (performanceAssets.has(visual.src)) expect(hash(file), visual.src).toBe(performanceAssets.get(visual.src));
      if (visual.kind === "mockup") mockups.push(hash(file));
    }
    expect(new Set(mockups).size, `repeated mockup on ${page.route}`).toBe(mockups.length);
  });

  it.each(campaigns)("$route uses intentional conversion and contextual destinations, with no dead demo fragment", async ({ page, wrapper }) => {
    const ringLink = "https://ring.com/appstore/mysentry?q=mysen";
    expect(page.hero.primaryAction.href).toBe(page === ring ? ringLink : page === employers ? "#demo" : "/download");
    const allowed = new Set(["/download", "/pricing#pricing-plans", "/how-it-works", "/integrations/ring", "/employers", "/employers#demo", "/resources/employer-one-pager", "/families", "/seniors", ringLink, "#demo"]);
    // Preserve existing nurse child journeys and the senior self/family decision paths.
    for (const route of routes(head("client/src/App.tsx")).keys()) {
      if (route.startsWith("/nurses/") || ["/safety-for/aging-parents", "/use-cases/medical-alert-app-for-seniors", "/guides/aging-in-place-checklist"].includes(route)) allowed.add(route);
    }
    allowed.add("/safety-for/aging-parents");
    const html = await renderWrapper(wrapper);
    if (wrapper === "Nurses") assertNurseLinks(html);
    else if (wrapper === "HowItWorks") assertHowLinks(html);
    else for (const action of actions(page)) {
      expect(action.label.trim()).not.toBe("");
      expect(allowed.has(action.href), `${page.route}: ${action.href}`).toBe(true);
      if (action.href === "#demo") {
        // A fragment is only valid if it has a real target, or the employer handler renders a button.
        expect(html.includes('id="demo"') || (page === employers && html.includes('data-demo-open="false"') && !html.includes('href="#demo"')), `${page.route}: #demo must open the existing demo or resolve to an element`).toBe(true);
      } else expect(html).toContain(`href="${action.href}"`);
    }
    if (page !== employers && page !== ring) expect(actions(page).some(action => action.href === "/pricing#pricing-plans")).toBe(true);
    if (wrapper !== "HowItWorks") expect(html).not.toMatch(/(?:start|try|claim)[^<]{0,50}7[- ]day|no credit card (?:needed|required)/i);
  });

  it("keeps the employer demo wired to the existing modal without changing its submission implementation", () => {
    const source = read("client/src/pages/Employers.tsx");
    expect(source).toMatch(/onDemoRequest=\{[\s\S]*?setIsDemoModalOpen\(true\)/);
    expect(source).toMatch(/<EmployerDemoModal\s+isOpen=\{isDemoModalOpen\}/);
    // December 2 owner-authorized copy variant; form behavior stays locked.
    const modal = read("client/src/components/EmployerDemoModal.tsx");
    const original = head("client/src/components/EmployerDemoModal.tsx");
    expect(source).toContain("incidentAlertCopy");
    for (const handler of ["handleChange", "handleSubmit", "handleClose"]) {
      const block = (value: string) => value.match(new RegExp(`  const ${handler} = [\\s\\S]*?\\n  };`))?.[0];
      expect(block(modal), handler).toBe(block(original));
    }
    expect(modal.slice(modal.indexOf("              <form"))).toBe(original.slice(original.indexOf("              <form")));
    expect(read("client/src/components/campaign/CampaignPage.tsx")).toContain("onClick={onDemoRequest}");
  });

  it.each([{ name: "families", value: copy(families) }, { name: "how-it-works", value: copy(howItWorks) }, { name: "Home", value: text(home) }])("$name explains actual Family GPS reports and separates crossings from emergencies", ({ value }) => {
    expect(value).toMatch(/Family Plan/);
    expect(value).toMatch(/last[- ]reported location/i);
    expect(value).toMatch(/(?:update time|location and (?:its )?time)/i);
    expect(value).toMatch(/(?:recognized.{0,55}crossings|crossings.{0,55}recognized)/i);
    expect(value).toMatch(/after.{0,40}activat|after.{0,40}zone is active/i);
    expect(value).toMatch(/not (?:uninterrupted )?live tracking/i);
    expect(value).toMatch(/push.{0,15}in-app (?:notifications|alerts)/i);
    expect(value).toMatch(/(?:Family GPS|Zone events|Zones|They) (?:never|do not) (?:starts?|triggers?) Panic, 911, (?:professional )?monitoring,? or Ring/i);
  });

  it("the actual setup guide distinguishes initial/off/empty zones and Admin assignment/permissions", () => {
    const faqs = howItWorks.sections.flatMap(section => section.faqs || []);
    const gps = howItWorks.sections.find(section => section.demo === "family-gps")!;
    expect(gps).toBeTruthy();
    const crossings = [gps.text, gps.note].join(" ");
    expect(crossings).toMatch(/Arrival\/Departure\/Both/);
    expect(crossings).toMatch(/subsequent recognized crossings after activation/i);
    expect(crossings).toMatch(/Initial position, switched-off zones and empty zones produce no new crossing alerts/);
    expect(crossings).toMatch(/Only the Family Admin manages zones, assignments and.{0,30}settings/);
    const roles = faqs.find(faq => /Family GPS sharing/i.test(faq.question))!.answer;
    expect(roles).toMatch(/New members need Admin zone assignment/);
    expect(roles).toMatch(/Child sharing.{0,70}automatically, without separate in-app acceptance/);
    expect(roles).toMatch(/Adults participate within account permissions/);
    expect(roles).toMatch(/OS permissions, connectivity and privacy requirements still apply/);
    expect(copy(howItWorks)).toContain("No route playback.");
  });

  it("Home retains the exact H1 and five native app scenes within the December 2 owner-approved five-audience expanded journey", () => {
    expect(blocks(home, "h1").map(text)).toEqual(["Never Face an Emergency Alone."]);
    for (const [className, dataName, expected] of [["people-copy", "data-aud", ["0", "1", "2", "3", "4"]], ["scene-copy", "data-scene", ["0", "1", "2", "3", "4"]]] as const) {
      expect(tags(home, "div").filter(tag => attr(tag, "class")?.split(/\s+/).includes(className)).map(tag => attr(tag, dataName))).toEqual(expected);
    }
    const sectionIds = tags(blocks(home, "main")[0], "section").filter(tag => !attr(tag, "class")?.split(/\s+/).includes("ring-marquee-banner")).map(tag => attr(tag, "id"));
    // The app section owns three original nested feature sections. It is one journey stage.
    expect(sectionIds).toEqual(["home", "problem", "everyday", "people", "intro", "monitoring", "app", "how", "features", "health", "family-gps", "ring", "support", "pricing", "faq", "get-started"]);
    const featureEntries = tags(home, "a").map(tag => attr(tag, "data-feature")).filter(Boolean);
    expect(featureEntries).toHaveLength(10);
    expect(new Set(featureEntries).size).toBe(10);
  });

  it("Home preserves original shell, Ring PR, stores, mockups and all scripts except the exact approved five-audience/control adaptation", () => {
    const addedScript = blocks(home, "script").filter(script => /src="\/mysentry-family-gps-demo\.0759800318d4\.js"/.test(script));
    expect(addedScript).toEqual(['<script defer src="/mysentry-family-gps-demo.0759800318d4.js"></script>']);
    const peaceScript = blocks(home, "script").filter(script => /src="\/mysentry-homepage-peace\.20261202\.js"/.test(script));
    expect(peaceScript).toEqual(['<script defer src="/mysentry-homepage-peace.20261202.js"></script>']);
    const restoredScripts = blocks(home, "script").filter(script => !addedScript.includes(script) && !peaceScript.includes(script)).map(script => {
      const pairs = [
        ["peopleNo.textContent=String(i+1).padStart(2,'0')+' / 05'", "peopleNo.textContent=String(i+1).padStart(2,'0')+' / 03'"],
        ["sDots=[...document.querySelectorAll('.scene-dots button')]", "sDots=[...document.querySelectorAll('.scene-dots span')]"],
        ["setAudience(Math.min(4,Math.floor(a*5)))", "setAudience(a < .36 ? 0 : a < .72 ? 1 : 2)"],
        ["gap*((i+.5)/5)", "gap*[.18,.54,.86][i]"],
        ["peopleItems.forEach(e=>{const active=+e.dataset.aud===i;e.classList.toggle('current',active);e.inert=!active;e.setAttribute('aria-hidden',String(!active))})", "peopleItems.forEach(e=>e.classList.toggle('current',+e.dataset.aud===i))"],
        ["e.classList.toggle('active',n===i);e.classList.toggle('before',n<i);if(e.classList.contains('scene-copy')){e.inert=n!==i;e.setAttribute('aria-hidden',String(n!==i))}", "e.classList.toggle('active',n===i);e.classList.toggle('before',n<i)"],
        ["sDots.forEach((e,n)=>{e.classList.toggle('active',n===i);if(n===i)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current')})", "sDots.forEach((e,n)=>e.classList.toggle('active',n===i))"],
      ];
      for (const [after, before] of pairs) script = script.replace(after, before);
      return script;
    });
    expect(restoredScripts).toEqual(blocks(originalHome, "script"));
    for (const tag of ["header", "footer"]) expect(blocks(home, tag), tag).toEqual(blocks(originalHome, tag));
    const banner = (html: string) => blocks(html, "section").find(section => /class="ring-marquee-banner"/.test(section));
    expect(banner(originalHome)).toBeTruthy();
    expect(banner(home)).toBe(banner(originalHome));
    const remaining = tags(home, "img");
    for (const image of tags(originalHome, "img")) {
      const index = remaining.indexOf(image);
      expect(index, `original image tag missing: ${image.slice(0, 100)}`).toBeGreaterThanOrEqual(0);
      if (index >= 0) remaining.splice(index, 1);
    }
    expect(remaining).toHaveLength(2);
    for (const image of remaining) expect(statSync(assetFile(attr(image, "src")!)).size).toBeGreaterThan(0);
    const storeLinks = (html: string) => tags(html, "a").map(tag => attr(tag, "href")).filter(href => href && /apps\.apple\.com|play\.google\.com|ring\.com\/appstore/.test(href)).sort();
    expect(storeLinks(home)).toEqual(storeLinks(originalHome));
  });

  it("Home keeps every original style and adds only GPS and owner-approved homepage expansion rules without a blocking stylesheet request", () => {
    const stylesheets = (html: string) => tags(html, "link").filter(tag => attr(tag, "rel") === "stylesheet");
    expect(stylesheets(home)).toEqual(stylesheets(originalHome));
    const extra = blocks(home, "style").filter(style => !blocks(originalHome, "style").includes(style));
    expect(extra).toHaveLength(2);
    expect(extra[0]).toContain('id="mysentry-family-gps-style"');
    expect(extra[1]).toContain('id="homepage-peace-expansion"');
    const originals = blocks(home, "style").filter(style => !extra.includes(style));
    expect(originals).toEqual(blocks(originalHome, "style"));
    const css = postcss.parse(extra[0].replace(/<style[^>]*>|<\/style>/g, ""));
    let rules = 0;
    css.walkRules(rule => {
      rules++;
      for (const selector of rule.selectors) expect(selector).toMatch(/^#family-gps(?:$|\s|:|\.)/);
    });
    expect(rules).toBeGreaterThan(0);
    expect(home).toContain('id="family-gps"');
    expect(home).toContain("Illustrative, not an app screen");
    expect(home).toContain('data-home-gps-demo="true"');
    expect(home).toContain("Try arrival");
    expect(home).toContain("Turn zone off");
  });

  it.each(campaigns)("$route renders approved visual treatment and accessible scene/feature panels", async ({ page, wrapper }) => {
    const stories = page.sections.filter(section => section.interaction === "stories");
    const features = page.sections.filter(section => section.interaction === "features");
    expect(stories.length).toBeGreaterThan(0);
    expect(stories[0].cards!.length).toBe(3);
    expect(features).toHaveLength(1);
    expect(features[0].cards!.length).toBeGreaterThanOrEqual(3);
    expect(features[0].cards!.length).toBeLessThanOrEqual(4);
    const html = await renderWrapper(wrapper);
    if (wrapper === "Nurses") {
      assertNurseJourney(html);
      const renderedSections = blocks(html, "section");
      expect(renderedSections[0]).toContain('alt="Homecare nurse in navy scrubs outside a residence"');
      expect(renderedSections[0]).toContain('alt="MySentry manual Panic Alarm screen"');
      expect(renderedSections[1]).toContain('aria-label="Partner and service context"');
      expect(blocks(renderedSections[2], "article")).toHaveLength(3);
      expect(blocks(renderedSections[3], "article")).toHaveLength(3);
      expect(renderedSections[4]).toContain('role="tablist" aria-label="Nurse safety benefits"');
      const benefitLabels = ["Panic + voice alerts", "MeetSafe", "Trusted contacts", "24/7 professional monitoring"];
      const buttons = blocks(renderedSections[4], "button");
      expect(buttons).toHaveLength(4);
      expect(buttons.map(text)).toEqual(benefitLabels);
      buttons.forEach((button, index) => {
        const tag = tags(button, "button")[0];
        expect(attr(tag, "type")).toBe("button");
        expect(attr(tag, "role")).toBe("tab");
        expect(attr(tag, "id")).toBe(`nurse-tab-${index}`);
        expect(attr(tag, "aria-controls")).toBe(`nurse-panel-${index}`);
        expect(attr(tag, "aria-selected")).toBe(index === 0 ? "true" : "false");
        expect(attr(tag, "tabindex")).toBe(index === 0 ? "0" : "-1");
      });
      const panels = tags(renderedSections[4], "div").filter(tag => attr(tag, "role") === "tabpanel");
      expect(panels).toHaveLength(4);
      panels.forEach((panel, index) => {
        expect(attr(panel, "id")).toBe(`nurse-panel-${index}`);
        expect(attr(panel, "aria-labelledby")).toBe(`nurse-tab-${index}`);
        expect(attr(panel, "tabindex")).toBe("0");
        expect(panel.includes(' hidden=""')).toBe(index !== 0);
      });
      for (const alt of ["MySentry Panic Alarm controls on a phone and watch", "MySentry MeetSafe scheduled safety check illustration", "MySentry emergency contacts screen", "MySentry automated emergency call illustration"]) expect(renderedSections[4]).toContain(`alt="${alt}"`);
      for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) expect(read("client/src/pages/Nurses.tsx")).toContain(`event.key === "${key}"`);
      expect(renderedSections[5]).toContain('data-service-demo="true"');
      expect(renderedSections[5]).toContain('aria-label="Illustration of an alert-based response plan"');
      expect(renderedSections[6]).toContain('class="nurse-partner-card"');
      expect(blocks(renderedSections[7], "article")).toHaveLength(2);
      expect(renderedSections[7].match(/Fictional example\. Not a customer testimonial\./g)).toHaveLength(2);
      expect(text(renderedSections[9])).toContain("Proposed offer. Not active. Pending approval.");
      expect(blocks(renderedSections[8], "article")).toHaveLength(2);
      expect(text(renderedSections[9])).toContain("Individual: $15/month");
      expect(text(renderedSections[9])).toContain("Family: $30/month");
      expect(blocks(renderedSections[10], "details")).toHaveLength(7);
      expect(renderedSections[11]).toContain('alt="QR code for mysentry.ai/download"');
      for (const image of tags(html, "img")) {
        const src = attr(image, "src")!;
        expect(src).toMatch(/^\/(?:homepage-v14\.20261203|nurses-20261203)\//);
        expect(src).not.toContain("..");
        expect(attr(image, "alt")?.trim(), src).toBeTruthy();
        expect(statSync(assetFile(src)).size, src).toBeGreaterThan(0);
      }
    } else if (wrapper === "HowItWorks") {
      assertHowJourney(html);
      for (const image of tags(html, "img")) {
        const src = attr(image, "src")!;
        expect(src).toMatch(/^\/how-it-works-v14\.20261204\//);
        expect(attr(image, "alt")?.trim(), src).toBeTruthy();
        expect(statSync(assetFile(src)).size, src).toBeGreaterThan(0);
      }
      expect(tags(html, "div").filter(tag => attr(tag, "data-rail") !== undefined)).toHaveLength(4);
      expect(tags(html, "button").filter(tag => attr(tag, "data-outcome") !== undefined).map(tag => attr(tag, "data-outcome"))).toEqual(["safe", "help", "timeout"]);
    } else {
      for (const section of blocks(html, "section")) expect(section).toMatch(/<img\b|data-gps-demo=|data-service-demo=/);
      for (const section of [...stories, ...features]) {
        const buttons = tags(html, "button").filter(tag => (attr(tag, "id") || "").startsWith(`${section.id}-tab-`));
        expect(buttons).toHaveLength(section.cards!.length);
        expect(buttons.filter(tag => attr(tag, "aria-selected") === "true")).toHaveLength(1);
        buttons.forEach((tag, index) => {
          expect(attr(tag, "role")).toBe("tab");
          expect(attr(tag, "aria-controls")).toBe(`${section.id}-panel-${index}`);
          expect(attr(tag, "tabindex")).toBe(index === 0 ? "0" : "-1");
        });
        section.cards!.forEach((_, index) => {
          const panel = tags(html, "div").find(tag => attr(tag, "id") === `${section.id}-panel-${index}`)!;
          expect(attr(panel, "role")).toBe("tabpanel");
          expect(attr(panel, "aria-labelledby")).toBe(`${section.id}-tab-${index}`);
          expect(attr(panel, "aria-hidden")).toBe(index === 0 ? "false" : "true");
          expect(panel.includes(' inert=""')).toBe(index !== 0);
        });
      }
    }
    for (const paragraph of blocks(html, "p")) expect(text(paragraph).split(/\s+/).length).toBeLessThanOrEqual(60);
  });

  it("GPS demos are illustrative website controls, never real location requests or emergency activations", async () => {
    for (const page of [families, agingParents, seniors, phoneWatch, howItWorks]) expect(page.sections.some(section => section.demo === "family-gps")).toBe(true);
    // The legacy How data remains supported by the shared renderer; live V14 has no GPS demo.
    const { default: CampaignPage } = await import("../client/src/components/campaign/CampaignPage");
    const html = renderToStaticMarkup(createElement(CampaignPage, { page: howItWorks }));
    expect(html).toContain("Illustrative, not an app screen");
    expect(html).toContain("The first reported position is not an arrival event.");
    expect(html).toContain("Zone events do not start emergency monitoring.");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Try departure/);
    const script = read("client/public/mysentry-family-gps-demo.0759800318d4.js");
    expect(script).not.toMatch(/fetch\(|sendBeacon|geolocation|localStorage|sessionStorage|trpc\./);
    expect(createHash("sha256").update(script).digest("hex").slice(0, 12)).toBe("0759800318d4");
    const sceneSource = read("client/src/components/campaign/CampaignScenes.tsx");
    for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) expect(sceneSource).toContain(`\"${key}\"`);
    expect(read("client/src/components/campaign/campaign.css")).toContain("prefers-reduced-motion:reduce");
  });

  it("split sections stay full-width while only their inner wrapper becomes a two-column grid", () => {
    const css = postcss.parse(read("client/src/components/campaign/campaign.css"));
    const splitSelectors: string[] = [];
    css.walkRules(rule => {
      for (const selector of rule.selectors) {
        if (selector.includes("campaign-split")) splitSelectors.push(selector);
      }
    });
    expect(splitSelectors).toHaveLength(3);
    expect(splitSelectors.every(selector => selector === ".campaign .campaign-container>.campaign-split")).toBe(true);
    // The outer section also has campaign-split when layout is split.
    // A broad selector created a nested grid and squeezed its content to half width.
    expect(read("client/src/components/campaign/CampaignPage.tsx")).toContain('className="campaign-split"');
  });

  it("all private protected-hash entries and shared Layout/SEO remain unchanged", () => {
    const protectedHashes = {
  "Dockerfile": "476172ac579b203e5cc820876268bc89ec298b77f96f1d94f3ee30f5b4684100",
  "package.json": "0eb6911e5b0c312aeee6430f7a2a8cd84f0b1b654e36471b7a562c58b09d0ed0",
  "pnpm-lock.yaml": "71c4626a4e181c1b4518f080584c6e07efe028cf0b1829b40e4145ceecda962b",
  "client/src/index.css": "71ae52b0ec0a297a9916fc9f85f8125d074577963e73741949fe75f60184a10e",
  "client/src/components/Navbar.tsx": "afe00af688f7281d61d96d8d79bb32af0b9ad0da91e8a6c74b4109b85337cf3c",
  "client/src/components/Footer.tsx": "098389a3962c56172d01a8db65b20439cd10917e82b3e89da5ed17593dc18af0"
} as Record<string, string>;
    expect(Object.keys(protectedHashes).length).toBeGreaterThan(0);
    for (const [file, expected] of Object.entries(protectedHashes)) expect(hash(file), file).toBe(expected);
    for (const file of ["client/src/components/Layout.tsx", "client/src/components/SEO.tsx"]) expect(read(file), file).toBe(head(file));
    expect(existsSync(path.join(root, ".dockerignore"))).toBe(trackedFiles.has(".dockerignore"));
    if (trackedFiles.has(".dockerignore")) expect(read(".dockerignore")).toBe(head(".dockerignore"));
  });
});
