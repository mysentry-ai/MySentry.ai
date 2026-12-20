import * as React from "react";
import { createElement, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { normalizeServiceCopy } from "./serviceCopyPreservation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: any) => createElement("a", { href, ...props }, children),
  useLocation: () => ["/", vi.fn()],
}));
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => createElement("main", null, children) }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/GetStartedSection", () => ({ default: () => null }));
vi.mock("@/components/EmployerDemoModal", () => ({ default: () => null }));
vi.mock("@/lib/metaPixel", () => ({ trackLeadEvent: vi.fn() }));
vi.mock("@/components/PerformanceImage", () => ({ default: (props: any) => createElement("img", props) }));
vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: any) => children,
  motion: new Proxy({}, {
    get: (_target, tag: string) => ({ children, initial, animate, whileInView, exit, transition, viewport, layoutId, ...props }: any) => createElement(tag, props, children),
  }),
}));

beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => vi.unstubAllGlobals());

function elements(node: React.ReactNode): React.ReactElement<any>[] {
  return React.Children.toArray(node).flatMap(child => isValidElement<{ children?: React.ReactNode }>(child)
    ? [child, ...elements(child.props.children)] : []);
}
function plain(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
}

const pagePaths = [
  "client/src/pages/Seniors.tsx", "client/src/pages/Families.tsx", "client/src/pages/Females.tsx",
  "client/src/pages/Employers.tsx", "client/src/pages/Nurses.tsx",
  "client/src/pages/industries/HomeHealthcare.tsx", "client/src/pages/integrations/RingIntegration.tsx",
];
const baseline = "98c31eb202de19c7bc7c23c1face35700e9a8acd";

function sourceContract(source: string, path: string) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const structure: string[] = [];
  const protectedValues: string[] = [];
  const mutableTextAttributes = new Set(["subtitle", "ctaText", "risks"]);
  const mutableObjectText = new Set(["title", "subtitle", "description", "desc", "tag", "ctaText", "body", "a"]);
  function visit(node: ts.Node) {
    structure.push(String(node.kind));
    if (ts.isJsxAttribute(node) && !mutableTextAttributes.has(node.name.getText(file))) {
      protectedValues.push(node.getText(file));
    }
    if (ts.isStringLiteral(node)) {
      const parent = node.parent;
      const mutable = ts.isJsxAttribute(parent) && mutableTextAttributes.has(parent.name.getText(file))
        || ts.isPropertyAssignment(parent) && mutableObjectText.has(parent.name.getText(file));
      if (!mutable) protectedValues.push(node.getText(file));
    }
    if (ts.isIdentifier(node) || ts.isNumericLiteral(node)) structure.push(node.getText(file));
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText(file) === "h1") {
      protectedValues.push(node.getText(file));
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return { structure, protectedValues };
}

describe("November document audience copy and preservation", () => {
  it.each(pagePaths)("preserves %s JSX, attributes, headline, media, destinations and behavior", path => {
    const before = execFileSync("git", ["show", `${baseline}:${path}`], { encoding: "utf8" });
    expect(sourceContract(normalizeServiceCopy(path, readFileSync(path, "utf8")), path)).toEqual(sourceContract(before, path));
  });

  it("passes qualified family workflows to the actual carousel without reducing or reordering cards", async () => {
    const { default: Families } = await import("../client/src/pages/Families");
    const { default: Carousel } = await import("../client/src/components/ExpandableCarousel");
    const tree = Families();
    const carousel = elements(tree).find(element => element.type === Carousel)!;
    const cards = carousel.props.items;
    expect(cards.map((card: any) => card.id)).toEqual([
      "kids-school", "teen-driving", "elderly-parents", "voice-panic", "emergency-contacts",
      "vacation-safety", "latchkey-kids", "new-driver", "college-student", "special-needs",
      "pet-walking", "biking", "babysitter", "online-gaming", "neighbors",
    ]);
    const descriptions = cards.map((card: any) => card.description).join(" ");
    expect(descriptions).not.toMatch(/send help immediately|driving habits|driving reports|speed, braking|geofences|wander from safe areas|everyone is notified promptly/);
    expect(cards.find((card: any) => card.id === "teen-driving").description).toContain("detection and response are not guaranteed");
    expect(cards.find((card: any) => card.id === "voice-panic").description).toContain("Use supported, configured voice controls");
    expect(descriptions).toContain("Family plan members and emergency contacts have different roles");
    const html = plain(renderToStaticMarkup(tree));
    expect(html).toContain("iPhone and Android family workflows");
    expect(html).toContain("15 Family Safety Situations to Plan For");
  });

  it("renders the situation-led women's page and passes non-guaranteed supporting features to the actual carousel", async () => {
    const { default: Females } = await import("../client/src/pages/Females");
    const { default: Carousel } = await import("../client/src/components/ExpandableCarousel");
    const tree = Females();
    const cards = elements(tree).find(element => element.type === Carousel)!.props.items;
    expect(cards).toHaveLength(15);
    const descriptions = cards.map((card: any) => card.description).join(" ");
    expect(descriptions).not.toMatch(/Walk With Me|virtually escort|summon police|sending your medical info|record video evidence|summoning immediate help|loud siren/);
    expect(cards.find((card: any) => card.id === "night-shift").description).toContain("Automated Call");
    expect(cards.find((card: any) => card.id === "night-shift").description).toContain("not an emergency call");
    expect(cards.find((card: any) => card.id === "dating-safety").description).toContain("contact notification follows your configured alert process");
    expect(cards.find((card: any) => card.id === "dating-safety").description).toContain("subject to plan support, permissions, and connection");
    const html = plain(renderToStaticMarkup(tree));
    expect(html).toContain("Heading home alone or working late? Plan a MySentry Safety Check or an alert with chosen contacts.");
    expect(html).toContain("call 911 or local emergency services directly if safe and able");
    expect(html).toContain("any escalation, including possible 911 contact, follows verification and the applicable response process.");
    expect(html).toContain("Dispatch and arrival are not guaranteed.");
  });

  it("renders senior self-buyer supporting copy with the unchanged three hero destinations", async () => {
    const { default: Seniors } = await import("../client/src/pages/Seniors");
    const html = renderToStaticMarkup(createElement(Seniors));
    expect(plain(html)).toContain("You choose the setup, permissions, and trusted contacts");
    expect(plain(html)).toContain("When professional monitoring is available and enabled, agents review permitted alert context and coordinate next steps");
    expect(plain(html)).toContain("does not guarantee a response");
    const hero = html.slice(0, html.indexOf("</section>"));
    expect([...hero.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(match => match[1])).toEqual([
      "/use-cases/medical-alert-app-for-seniors", "/pricing", "/guides/aging-in-place-checklist",
    ]);
  });

  it("renders distinct personal-nurse and agency-evaluation actions without making new forms", async () => {
    const { default: Nurses } = await import("../client/src/pages/Nurses");
    const { default: Employers } = await import("../client/src/pages/Employers");
    const nurse = renderToStaticMarkup(createElement(Nurses));
    expect(nurse).toMatch(/<a[^>]*href="\/pricing"[^>]*>Review Personal Plans<\/a>/);
    expect(nurse).toMatch(/<a[^>]*href="\/employers"[^>]*>Agency Demo Options<\/a>/);
    const employer = plain(renderToStaticMarkup(createElement(Employers)));
    expect(employer).toContain("BOOK A DEMO");
    expect(employer).toContain("available support, and pilot criteria");
    expect(employer).toContain("Confirm devices, plans, worker consent, permissions, and coverage");
    expect(employer).toContain("alert reviewers, escalation steps, and disconnected-area backups");
    expect(employer).not.toContain("Reduce liability and ensure employee safety");
  });

  it("renders three home-healthcare setting problems in the existing paragraph before the setup plan", async () => {
    const { default: HomeHealthcare } = await import("../client/src/pages/industries/HomeHealthcare");
    const html = plain(renderToStaticMarkup(createElement(HomeHealthcare)));
    const problems = "During solo home visits, nurses work out of sight of colleagues. Household conditions sometimes change during a visit. Some routes between appointments cross weak-signal areas.";
    expect(html).toContain(problems);
    expect(html.indexOf(problems)).toBeLessThan(html.indexOf("Review the Work Environment"));
    expect(html).toContain("worker consent, agency contacts, escalation responsibilities");
    expect(html).toContain("Emergency escalation follows verification and the applicable response process");
  });

  it("renders conditional Ring linking, permissions and camera availability without changing enrollment destinations", async () => {
    const { default: RingIntegration } = await import("../client/src/pages/integrations/RingIntegration");
    const html = renderToStaticMarkup(createElement(RingIntegration));
    const text = plain(html);
    expect(text).toContain("required entitlement, account linking, and camera permissions");
    expect(text).toContain("Camera context is not part of every event");
    expect(text).toContain("supported live streaming you want available during a Panic Alarm");
    expect(text).toContain("Availability depends on support for that alert, camera connectivity, and the camera view.");
    expect(html).toContain('href="https://ring.com/appstore/mysentry?q=mysen"');
    expect(html).toContain('href="/pricing"');
    expect(text).not.toMatch(/always see your camera|all Ring cameras|official partner|guaranteed dispatch/);
  });
});
