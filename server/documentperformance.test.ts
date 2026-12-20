import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ openFaq: null as number | null }));
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    // Select the actual template's initial FAQ state for server rendering.
    // Native keyboard dispatch and browser focus remain parent-owned checks.
    useState: (initial: unknown) => actual.useState(initial === null ? state.openFaq : initial),
  };
});
vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: any) => createElement("a", { href, ...props }, children),
}));
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => createElement("main", null, children) }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/GetStartedSection", () => ({ default: () => null }));

import SEOPageTemplate from "../client/src/components/SEOPageTemplate";

beforeEach(() => {
  vi.stubGlobal("React", React);
  state.openFaq = null;
});
afterEach(() => vi.unstubAllGlobals());

const props = {
  seoTitle: "Existing title", seoDescription: "Existing description", label: "Feature",
  h1: "Existing main headline", problem: "Existing problem", empathy: "Existing explanation", steps: [],
  primaryCta: { text: "Existing action", href: "/download" },
  directAnswer: "Existing answer", howItWorks: [], afterAlert: [], bestFor: [], notIdealFor: [],
  keyTakeaways: [], relatedLinks: [],
  faqs: [
    { question: "First existing question?", answer: "First existing answer." },
    { question: "Second existing question?", answer: "Second existing answer." },
  ],
  comparisonTable: {
    heading: "Existing comparison heading", columns: ["MySentry", "Other option"],
    rows: [{ feature: "Existing feature", values: ["Existing first value", "Existing second value"] }],
  },
};
function render() {
  return renderToStaticMarkup(createElement(SEOPageTemplate, props));
}
function faqButtons(html: string) {
  return [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
}
function attribute(markup: string, name: string) {
  return markup.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
}
function visualSource(source: string) {
  const tree = ts.createSourceFile("SEOPageTemplate.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const tags: string[] = [];
  const attributes: string[] = [];
  const conditionals: string[] = [];
  function visit(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) tags.push(node.tagName.getText(tree));
    if (ts.isJsxAttribute(node) && !/^(?:id|role|scope|type|aria-.+|focusable)$/.test(node.name.getText(tree))) attributes.push(node.getText(tree));
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) conditionals.push(node.left.getText(tree));
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return { tags, attributes, conditionals };
}

describe("document performance semantic-only template repairs", () => {
  it("renders native non-submit FAQ buttons with accurate collapsed state and no dangling panel references", () => {
    const html = render();
    const buttons = faqButtons(html);
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(attribute(button[1], "type")).toBe("button");
      expect(attribute(button[1], "aria-expanded")).toBe("false");
      expect(attribute(button[1], "id")).toBeTruthy();
      expect(attribute(button[1], "aria-controls")).toBeUndefined();
      expect(button[2]).toMatch(/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/);
    }
    expect(html).not.toContain('role="region"');
    expect(html).not.toContain("First existing answer.");
  });

  it.each([0, 1])("associates only the existing expanded FAQ %i with its named answer panel", index => {
    state.openFaq = index;
    const html = render();
    const buttons = faqButtons(html);
    expect(buttons.map(button => attribute(button[1], "aria-expanded"))).toEqual(index === 0 ? ["true", "false"] : ["false", "true"]);
    const selected = buttons[index];
    const panelId = attribute(selected[1], "aria-controls");
    const triggerId = attribute(selected[1], "id");
    expect(panelId).toBeTruthy();
    expect(html).toContain(`id="${panelId}" role="region" aria-labelledby="${triggerId}" class="px-5 pb-5"`);
    expect(html).toContain(props.faqs[index].answer);
    expect(html).not.toContain(props.faqs[1 - index].answer);
    expect((html.match(/role="region"/g) ?? [])).toHaveLength(1);
    expect(selected[2]).toContain("rotate-180");
  });

  it("keeps useId associations unique when two actual templates share a document", () => {
    state.openFaq = 0;
    const html = renderToStaticMarkup(createElement(React.Fragment, null,
      createElement(SEOPageTemplate, props), createElement(SEOPageTemplate, props)));
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const match of html.matchAll(/\saria-(?:controls|labelledby)="([^"]+)"/g)) expect(ids).toContain(match[1]);
  });

  it("labels the actual comparison table and exposes column and row headers without replacing cells", () => {
    const html = render();
    const table = html.match(/<table\b([^>]*)>([\s\S]*?)<\/table>/)!;
    const headingId = attribute(table[1], "aria-labelledby");
    expect(headingId).toBeTruthy();
    expect(html).toContain(`<h2 id="${headingId}"`);
    expect((table[2].match(/<th\b[^>]*scope="col"/g) ?? [])).toHaveLength(3);
    expect(table[2]).toContain('<td role="rowheader" class="px-5 py-3 font-medium text-[#1a1a1a]">Existing feature</td>');
    expect(table[2]).toContain("Existing first value");
    expect(table[2]).toContain("Existing second value");
  });

  it("preserves every existing template tag, class, image option, CTA destination and conditional element branch", () => {
    const baseline = execFileSync("git", ["show", "98c31eb202de19c7bc7c23c1face35700e9a8acd:client/src/components/SEOPageTemplate.tsx"], { encoding: "utf8" });
    const current = fs.readFileSync("client/src/components/SEOPageTemplate.tsx", "utf8");
    expect(visualSource(current)).toEqual(visualSource(baseline));
    expect(render()).toContain('>Existing main headline</h1>');
  });
});
