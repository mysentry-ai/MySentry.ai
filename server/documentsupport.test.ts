import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { normalizeServiceCopy } from "./serviceCopyPreservation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ seo: [] as any[] }));
vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: any) => createElement("a", { href, ...props }, children),
}));
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => createElement("div", null, children) }));
vi.mock("@/components/SEO", () => ({ default: (props: any) => { state.seo.push(props); return null; } }));
vi.mock("@/components/GetStartedSection", () => ({ default: () => null }));
vi.mock("@/components/PerformanceImage", () => ({ default: (props: any) => createElement("img", props) }));
vi.mock("framer-motion", () => ({
  motion: new Proxy({}, { get: (_target, tag: string) => ({ children, initial, animate, whileInView, exit, transition, ...props }: any) => createElement(tag, props, children) }),
}));

beforeEach(() => { vi.stubGlobal("React", React); state.seo = []; });
afterEach(() => vi.unstubAllGlobals());

async function watch(kind: "apple" | "samsung") {
  const page = kind === "apple"
    ? await import("../client/src/pages/compare/AppleWatchFallDetectionVsMysentry")
    : await import("../client/src/pages/compare/SamsungGalaxyWatchVsMysentry");
  return renderToStaticMarkup(createElement(page.default));
}
async function integration(kind: "apple" | "samsung") {
  const page = kind === "apple"
    ? await import("../client/src/pages/integrations/AppleWatchIntegration")
    : await import("../client/src/pages/integrations/SamsungGalaxyWatchIntegration");
  return renderToStaticMarkup(createElement(page.default));
}
function text(html: string) { return html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " "); }
function faqSchema() {
  const schema = state.seo.at(-1).schema;
  return (Array.isArray(schema) ? schema : [schema]).find((item: any) => item["@type"] === "FAQPage");
}

const root = resolve(import.meta.dirname, "..");
const baseline = "98c31eb202de19c7bc7c23c1face35700e9a8acd";
const changedPages = [
  "client/src/pages/CompareHub.tsx",
  "client/src/pages/compare/WearableSafetyComparison.tsx",
  "client/src/pages/integrations/AppleWatchIntegration.tsx",
  "client/src/pages/integrations/SamsungGalaxyWatchIntegration.tsx",
  "client/src/pages/guides/SeniorSafetyPlanningGuide.tsx",
];
function prior(path: string) { return execFileSync("git", ["show", `${baseline}:${path}`], { cwd: root, encoding: "utf8" }); }
function sourceTree(source: string) { return ts.createSourceFile("page.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX); }
function fingerprint(source: string) {
  // Only public string/text replacements may differ. Structure, identifiers,
  // expressions, attributes and protected literal values must remain identical.
  const tree = sourceTree(source);
  const nodes: string[] = [];
  const protectedNames = new Set(["h1", "seoTitle", "seoDescription", "canonical", "heroQuestion", "heroImage", "href", "nativeSourceHref", "setupSourceHref", "className"]);
  function visit(node: ts.Node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) {
      let protectedValue = false;
      if (ts.isJsxAttribute(node.parent)) protectedValue = protectedNames.has(node.parent.name.getText(tree));
      if (ts.isPropertyAssignment(node.parent)) {
        const name = node.parent.name.getText(tree);
        const topLevelConfig = ts.isVariableDeclaration(node.parent.parent.parent);
        protectedValue = protectedNames.has(name) || (topLevelConfig && ["title", "description"].includes(name));
      }
      nodes.push(protectedValue ? `locked:${node.getText(tree)}` : `copy:${node.kind}`);
      return;
    }
    nodes.push(`${node.kind}:${ts.isIdentifier(node) || ts.isNumericLiteral(node) ? node.getText(tree) : ""}`);
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return nodes;
}

describe("November 30 support-owned comparison and setup copy", () => {
  it.each(["apple", "samsung"] as const)("renders the actual %s comparison with preserved native SOS and conditional monitoring", async kind => {
    const html = await watch(kind);
    const copy = text(html);
    expect(copy).toContain(kind === "apple"
      ? "MySentry connects supported watch events, configured ways to ask for help, your people, and permitted context in one safety workflow"
      : "MySentry adds configured ways to ask for help, informational wellness context, family alerts, and permitted incident context around supported watch events");
    expect(copy).toContain("configured voice panic");
    expect(copy).toContain(kind === "apple"
      ? "When professional monitoring is active, the 24/7 team reviews permitted alert context"
      : "The 24/7 team reviews permitted alert context under the applicable service setup");
    expect(copy).toContain("follows verification and the applicable response process");
    expect(copy).toContain("Detection, delivery, and response are not guaranteed");
    expect(copy).toContain("mixed-device family use does not mean every watch-phone pairing works");
    expect(copy).toContain("informational context");
    expect(copy).not.toContain("verify critical patterns");
    expect(copy).not.toContain("Test every trigger");
    expect(copy).toContain("approved non-emergency test procedure before activating an alert");
    expect((html.match(/<h1\b/g) ?? [])).toHaveLength(1);
    expect((html.match(/<table\b/g) ?? [])).toHaveLength(1);
    expect((html.match(/<th scope="row"/g) ?? [])).toHaveLength(6);
    expect((html.match(/<details\b/g) ?? [])).toHaveLength(5);
    const faq = faqSchema();
    expect(faq.mainEntity).toHaveLength(5);
    for (const item of faq.mainEntity) expect(copy).toContain(item.acceptedAnswer.text);
    expect(html).toContain(`href="${kind === "apple" ? "https://support.apple.com/en-us/108896" : "https://www.samsung.com/us/support/answer/ANS10003423/"}"`);
  });

  it("retains Apple headline and documents native age/settings without asserting MySentry model parity", async () => {
    const copy = text(await watch("apple"));
    expect(copy).toContain("Your Apple Watch detects some falls. Who helps coordinate what happens next?");
    expect(copy).toContain("Wrist Detection");
    expect(copy).toContain("adults 18 or older");
    expect(copy).toContain("compatible models do not establish MySentry feature compatibility");
    expect(copy).toContain("call emergency services directly under Apple's documented conditions");
  });

  it("retains Samsung headline and distinguishes native settings and cancellation from MySentry behavior", async () => {
    const copy = text(await watch("samsung"));
    expect(copy).toContain("Your Galaxy Watch has SOS. Who keeps the whole safety plan connected?");
    expect(copy).toContain("Galaxy Wearable with the watch connected");
    expect(copy).toContain("Samsung's model-specific cancellation instructions for native SOS");
    expect(copy).toContain("MySentry cancellation steps depend on the supported workflow");
    expect(copy).toContain("native settings place a configured emergency call");
  });

  it.each(["apple", "samsung"] as const)("renders the actual %s integration with supported live features and backup boundaries", async kind => {
    const copy = text(await integration(kind));
    expect(copy).toContain("approved non-emergency test procedure");
    expect(copy).toContain(kind === "apple" ? "With the required permissions and connections" : "These functions require supported devices, setup, permissions, and connectivity");
    expect(copy).toContain(kind === "apple"
      ? "Professional review follows the account's configured service and the event's permitted context"
      : "Where professional review is configured, agents review permitted alert context and coordinate next steps");
    expect(copy).toContain("Wellness context is non-medical");
    expect(copy).toContain("low battery, disconnected devices, or missing signal");
    expect(copy).toContain("Voice-enabled Panic Alarm");
    expect(copy).toContain("Supported wellness analysis");
    expect(copy).not.toContain("rest-state and multi-reading checks");
    const faq = faqSchema();
    expect(faq.mainEntity).toHaveLength(5);
    expect(faq.mainEntity.some((item: any) => item.acceptedAnswer.text.includes("supported iOS or Android phones"))).toBe(true);
    expect(faq.mainEntity.some((item: any) => item.acceptedAnswer.text.includes("follows verification and the applicable response process"))).toBe(true);
  });

  it("renders the actual comparison hub distinguishing missing evidence from absence", async () => {
    const { default: Page } = await import("../client/src/pages/CompareHub");
    const copy = text(renderToStaticMarkup(createElement(Page)));
    expect(copy).toContain("A feature not established by a source is unverified, not necessarily absent");
    expect(copy).toContain("Choose a Safety Service by How It Works");
  });

  it("passes the actual senior guide backup FAQ through the template's FAQ schema without invented cancellation behavior", async () => {
    const { default: Page } = await import("../client/src/pages/guides/SeniorSafetyPlanningGuide");
    const copy = text(renderToStaticMarkup(createElement(Page)));
    expect(copy).toContain("Build a Senior Safety Plan That Respects Independence");
    const faq = faqSchema().mainEntity.find((item: any) => item.name === "What should the backup plan include?");
    expect(faq.acceptedAnswer.text).toContain("charging, watch-phone connection and permission checks");
    expect(faq.acceptedAnswer.text).toContain("do not assume cancellation recalls a sent alert");
    expect(faqSchema().mainEntity).toHaveLength(5);
  });

  it.each(changedPages)("preserves JSX, classes, links, metadata, headlines and source structure in %s", path => {
    expect(fingerprint(normalizeServiceCopy(path, readFileSync(resolve(root, path), "utf8")))).toEqual(fingerprint(prior(path)));
  });
});
