import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: any) => createElement("a", { href, ...props }, children),
  useLocation: () => ["/females", vi.fn()],
}));
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => createElement("main", null, children) }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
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

const source = readFileSync("client/src/pages/Females.tsx", "utf8");
const css = readFileSync("client/src/pages/women-health-first.css", "utf8");
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

async function markup() {
  const { default: Females } = await import("../client/src/pages/Females");
  return renderToStaticMarkup(createElement(Females));
}

describe("women visual-first refresh", () => {
  it("renders three setting-specific photo problems before the health-first answer", async () => {
    const html = await markup();
    const problems = html.slice(html.indexOf('class="women-problem-grid"'), html.indexOf('class="women-empathy"'));
    expect(problems.match(/<article\b/g)).toHaveLength(3);
    expect(problems.match(/<img\b/g)).toHaveLength(3);
    for (const setting of ["On your run", "After a late shift", "On the ride home"]) expect(problems).toContain(setting);
    expect(html.indexOf('id="women-problems-heading"')).toBeLessThan(html.indexOf('id="women-health-heading"'));
    expect(plain(html)).toContain("You have enough to think about.");
  });

  it("renders a prominent supplied product mockup without presenting it as an authenticated screenshot", async () => {
    const html = await markup();
    expect(html).toContain('src="/images/app-home.png"');
    expect(html).toContain("Supplied product mockup");
    expect(html).toContain("Illustrative interface. Features and layout may vary.");
    expect(css).toContain(".women-product-visual > img");
    expect(source).not.toMatch(/authenticated screenshot|real app screenshot/i);
  });

  it("provides visible 1-2-3 setup with icons, download navigation and a local backup", async () => {
    const html = await markup();
    const steps = html.slice(html.indexOf('class="women-setup-steps"'), html.indexOf('class="women-photo women-setup-photo"'));
    for (const number of [1, 2, 3]) expect(steps).toContain(`class="women-setup-number">${number}</span>`);
    expect(steps.match(/<svg\b/g)?.length).toBeGreaterThanOrEqual(3);
    expect(steps).toContain('href="/download"');
    expect(plain(steps)).toContain("Get MySentry");
    expect(plain(steps)).toContain("Choose your contacts");
    expect(plain(steps)).toContain("Check before you go");
    expect(plain(steps)).toContain("direct way to reach emergency services");
  });

  it("uses the existing general MySentry explainer as an accessible external play link without autoplay", async () => {
    const html = await markup();
    const video = html.slice(html.indexOf('class="women-section women-video"'), html.indexOf('class="women-section women-response"'));
    expect(video).toContain('href="https://www.youtube.com/watch?v=7eT5sQQgsm8"');
    expect(video).toContain('src="https://i.ytimg.com/vi/7eT5sQQgsm8/hqdefault.jpg"');
    expect(video).toContain('aria-label="Watch the MySentry explainer on YouTube, opens in a new tab"');
    expect(plain(video)).toContain("not a testimonial or a women-specific case study");
    expect(video).not.toMatch(/<iframe|<video|autoplay/i);
  });

  it("preserves exact commercial terms and meaningful medical and emergency limits", async () => {
    const text = plain(await markup());
    for (const term of ["$15", "$144/year", "$30", "$288/year", "You plus up to 5 loved ones, 6 people total.", "24/7 professional monitoring included in all paid plans.", "7-day free trial. Cancel anytime.", "$4.99/month per device"]) expect(text).toContain(term);
    for (const limit of ["does not diagnose", "can miss an incident", "not constant surveillance", "does not guarantee detection, delivery, contact, dispatch, or arrival", "call 911 or local emergency services directly if safe and able"]) expect(text).toContain(limit);
    expect(source).toContain("<SEO />");
    expect(source).not.toMatch(/[\u2013\u2014]/);
  });

  it("references available local images and scopes responsive additions to this page", () => {
    for (const path of source.matchAll(/(?:src|image):?=?[\s]*"(\/(?:images|homepage-v14[^/]+)\/[^"\s]+)"/g)) {
      expect(existsSync(`client/public${path[1]}`), path[1]).toBe(true);
    }
    expect(css).toContain("@media (max-width: 767px)");
    expect(css).toContain(".women-health-first .women-problem-grid");
    expect(css).toContain("prefers-reduced-motion");
  });
});
