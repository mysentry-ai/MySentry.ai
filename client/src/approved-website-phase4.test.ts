import fs from "node:fs";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SENIORS_V6_HTML } from "../../shared/seniors-v6";
import { FAMILY_V4_HTML } from "../../shared/family-v4";
import guides, { GUIDE_CONTENT, GUIDE_PAGE_HTML } from "../../shared/website-20261230/guides";
import { APPROVED_PAGE_HTML } from "../../shared/website-20261230/pages";
import { renderApprovedPage, BOUNDARIES } from "../../shared/website-20261230/template";
import {
  agingChecklistCaptureHtml,
  footerNewsletterCaptureHtml,
  replaceFooterNewsletterHtml,
  initializeApprovedCapture,
  APPROVED_CAPTURE_CSS,
  APPROVED_CAPTURE_JS,
  APPROVED_CAPTURE_STYLESHEET,
  APPROVED_CAPTURE_SCRIPT,
  CAPTURE_COPY,
} from "../../shared/website-20261230/capture";
import { PUBLIC_FOOTER_HTML } from "./components/public-shell/publicShellMarkup";
import { renderSeoHtml } from "../../server/seo/render-seo-html";
import { resolveMeta } from "../../server/seo/resolve-meta";
import { CANONICAL_REDIRECTS } from "../../shared/seo/redirects";

const root = path.resolve(import.meta.dirname, "../..");
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const footer = home.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)![0];
const guidePaths = [
  "/guides/lone-worker-safety",
  "/guides/senior-safety-planning",
  "/guides/aging-in-place-checklist",
  "/guides/family-safety-without-constant-tracking",
  "/guides/night-shift-nurse-safety-checklist",
  "/guides/wearable-fall-detection-limitations",
];
const template = '<!doctype html><html lang="en"><head><title>MySentry</title></head><body><div id="root"></div></body></html>';
const count = (html: string, value: string) => html.split(value).length - 1;
const ids = (html: string) => [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);

function assertChecklist(html: string, id: string, source: string, title?: string) {
  const capture = agingChecklistCaptureHtml(id, source, title);
  expect(html).toContain(capture);
  expect(count(html, 'data-approved-capture="checklist"')).toBe(1);
  expect(capture.indexOf(CAPTURE_COPY.notice)).toBeLessThan(capture.indexOf(CAPTURE_COPY.planned));
  expect(capture.indexOf(CAPTURE_COPY.planned)).toBeLessThan(capture.indexOf(CAPTURE_COPY.line));
  expect(capture.indexOf(CAPTURE_COPY.noticeHeading)).toBeLessThan(capture.indexOf("<form"));
  expect(capture).toContain('data-capture-uninitialized disabled');
  expect(capture).toContain('name="email" type="email"');
  expect(capture).toContain('role="status" aria-live="polite"');
  expect(capture).toContain('<a href="/privacy">Privacy Policy</a>');
}

afterEach(() => vi.unstubAllGlobals());

describe("approved website phase four static capture integration", () => {
  it("retains the planned email sentences verbatim while explicitly separating save-only availability", () => {
    expect(CAPTURE_COPY.heading).toBe("The Aging in Place Safety Checklist");
    expect(CAPTURE_COPY.line).toBe("A room-by-room checklist to plan home safety, communication and emergency contacts together. We will email it to you, free.");
    expect(CAPTURE_COPY.button).toBe("Send me the checklist");
    expect(CAPTURE_COPY.smallPrint).toBe("One email with your checklist, then occasional safety tips. Unsubscribe anytime.");
    expect(CAPTURE_COPY.footerHeading).toBe("Safety tips for the people you love.");
    expect(CAPTURE_COPY.footerLine).toBe("One short email a week. No noise.");
    expect(CAPTURE_COPY.footerButton).toBe("Keep me posted");
    expect(CAPTURE_COPY.planned).toBe("Planned email offering:");
    expect(CAPTURE_COPY.noticeHeading).toBe("Save-only signup");
    expect(CAPTURE_COPY.notice).toBe("Email sending is not active. This form saves your email address only. No email will be sent when you submit.");
    expect(CAPTURE_COPY.success).toBe("Your email address has been saved. No email has been sent.");
  });

  it("puts exactly one homepage checklist directly after #who, before #problem and the alert flow", () => {
    assertChecklist(home, "home-aging-checklist", "/");
    const audience = home.match(/<section\b[^>]*id="who"[^>]*>[\s\S]*?<\/section>/)![0];
    expect(home).toContain(audience + "\n" + agingChecklistCaptureHtml("home-aging-checklist", "/"));
    expect(home.indexOf('id="who"')).toBeLessThan(home.indexOf('id="home-aging-checklist"'));
    expect(home.indexOf('id="home-aging-checklist"')).toBeLessThan(home.indexOf('id="problem"'));
    expect(home.indexOf('id="problem"')).toBeLessThan(home.indexOf('id="how"'));
    expect(home.indexOf('id="how"')).toBeLessThan(home.indexOf('id="features"'));
    expect(new Set(ids(home)).size).toBe(ids(home).length);
  });

  it.each([
    ["seniors", SENIORS_V6_HTML, "seniors-aging-checklist", "/seniors", "SENIORS_V6_HTML", "shared/seniors-v6.ts"],
    ["families", FAMILY_V4_HTML, "families-aging-checklist", "/families", "FAMILY_V4_HTML", "shared/family-v4.ts"],
  ])("puts one %s checklist after the late family story, before setup, without embedding a second footer", (_name, html, id, source, exportName, filename) => {
    assertChecklist(html, id, source);
    expect(html.indexOf('id="plans"')).toBeLessThan(html.indexOf('id="for-family"'));
    expect(html.indexOf('id="for-family"')).toBeLessThan(html.indexOf(`id="${id}"`));
    expect(html).toContain(agingChecklistCaptureHtml(id, source) + '\n<section class="section" id="getting-started">');
    expect(html.indexOf(`id="${id}"`)).toBeLessThan(html.indexOf('id="getting-started"'));
    expect(html).not.toMatch(/<footer\b/);
    expect(html).not.toContain('data-approved-capture="footer"');
    const literal = read(filename).match(new RegExp(`export const ${exportName} = (".*");`))![1];
    expect(JSON.parse(literal)).toBe(html);
    expect(new Set(ids(html + PUBLIC_FOOTER_HTML)).size).toBe(ids(html + PUBLIC_FOOTER_HTML).length);
  });

  it("replaces only the homepage newsletter column and regenerates the single authoritative footer", () => {
    const column = footerNewsletterCaptureHtml("home-footer-capture");
    expect(footer).toContain(column);
    expect(PUBLIC_FOOTER_HTML).toBe(footer);
    expect(count(home, '<footer class="site-footer"')).toBe(1);
    expect(count(footer, 'data-approved-capture="footer"')).toBe(1);
    expect(footer).not.toContain('id="newsletter-form"');
    expect(replaceFooterNewsletterHtml(footer, "test-footer")).toBe(footer.replace(column, footerNewsletterCaptureHtml("test-footer")));
    for (const href of ["/privacy", "/terms", "/sms-consent", "/account-deletion", "/partners", "/contact"]) expect(footer).toContain(`href="${href}"`);
    expect(footer.indexOf(CAPTURE_COPY.notice)).toBeLessThan(footer.indexOf(CAPTURE_COPY.footerLine));
    expect(footer.indexOf(CAPTURE_COPY.planned)).toBeLessThan(footer.indexOf(CAPTURE_COPY.footerLine));
  });

  it("loads the exact capture stylesheet and deferred script once in the static homepage head", () => {
    const head = home.slice(0, home.indexOf("</head>"));
    expect(head).toContain(APPROVED_CAPTURE_STYLESHEET);
    expect(head).toContain(APPROVED_CAPTURE_SCRIPT);
    expect(count(home, APPROVED_CAPTURE_CSS)).toBe(1);
    expect(count(home, APPROVED_CAPTURE_JS)).toBe(1);
    for (const asset of [APPROVED_CAPTURE_CSS, APPROVED_CAPTURE_JS]) expect(fs.existsSync(path.join(root, "client/public", asset))).toBe(true);
    const css = read("client/public" + APPROVED_CAPTURE_CSS);
    expect(css).toContain(".approved-capture-notice");
    expect(css).toContain("border: 2px solid");
    expect(css).toContain(".approved-capture-planned { display: block; font-weight: 700;");
  });

  it("registers the prepared guides hub and links every existing guide without changing canonicals", () => {
    expect(Object.keys(GUIDE_CONTENT).sort()).toEqual([...guidePaths].sort());
    expect(Object.keys(GUIDE_PAGE_HTML).sort()).toEqual([...guidePaths].sort());
    expect(APPROVED_PAGE_HTML["/guides"]).toBe(renderApprovedPage(guides));
    assertChecklist(APPROVED_PAGE_HTML["/guides"], "guides-hub-checklist", "/guides", GUIDE_CONTENT["/guides/aging-in-place-checklist"].h1);
    for (const route of guidePaths) {
      expect(APPROVED_PAGE_HTML["/guides"]).toContain(`href="${route}"`);
      expect(GUIDE_CONTENT[route].canonical).toBe("https://mysentry.ai" + route);
    }
    expect(CANONICAL_REDIRECTS["/guides/professional-monitoring"]).toBe("/features/24-7-professional-monitoring");
  });

  it.each(guidePaths)("keeps one exact checklist at the end of %s, with related guide context and final boundaries intact", route => {
    const html = GUIDE_PAGE_HTML[route];
    const id = `guide-${route.split("/").pop()}-checklist`;
    assertChecklist(html, id, route, GUIDE_CONTENT[route].h1);
    expect(html.indexOf('id="guide-close"')).toBeLessThan(html.indexOf(`id="${id}"`));
    expect(html).toContain(agingChecklistCaptureHtml(id, route, GUIDE_CONTENT[route].h1) + '</div></div></section><section class="gps-section gps-soft"><div class="gps-wrap"><h2>Important service information</h2>');
    expect(html).toContain(BOUNDARIES);
    expect(html).not.toMatch(/<footer\b/);
    expect(html).not.toContain("/approved-plan-assets/");
    if (route === "/guides/lone-worker-safety") {
      expect(html).not.toContain("approved-hero-art");
      expect(html).toContain("approved-no-hero-art");
    }
    expect(new Set(ids(html + PUBLIC_FOOTER_HTML)).size).toBe(ids(html + PUBLIC_FOOTER_HTML).length);
  });

  it("serves audience pages, guides and hub with one authoritative footer and one of each capture asset", async () => {
    for (const route of ["/seniors", "/families", "/guides", ...guidePaths]) {
      const meta = await resolveMeta(route, "https://mysentry.ai");
      const html = renderSeoHtml(template, meta);
      expect(meta.found, route).toBe(true);
      expect(html, route).toContain(`rel="canonical" href="https://mysentry.ai${route}"`);
      expect(count(html, '<footer class="site-footer"'), route).toBe(1);
      expect(count(html, 'data-approved-capture="footer"'), route).toBe(1);
      expect(count(html, 'data-approved-capture="checklist"'), route).toBe(1);
      expect(count(html, APPROVED_CAPTURE_CSS), route).toBe(1);
      expect(count(html, APPROVED_CAPTURE_JS), route).toBe(1);
      expect(html, route).toContain(APPROVED_CAPTURE_SCRIPT);
    }
  });

  it("initializes the audience, guide and hub roots locally without depending on injected scripts", () => {
    for (const filename of ["client/src/pages/Seniors.tsx", "client/src/pages/Families.tsx", "client/src/pages/Guides.tsx", "client/src/components/ApprovedPublicPage.tsx"]) {
      const source = read(filename);
      expect(source, filename).toContain("initializeApprovedCapture(");
      expect(source, filename).toContain("useLayoutEffect");
      expect(source, filename).toContain("ref={root}");
    }
    for (const filename of ["client/src/pages/Seniors.tsx", "client/src/pages/Families.tsx"]) {
      const source = read(filename);
      expect(source).toContain('<link rel="stylesheet" href={APPROVED_CAPTURE_CSS} />');
      expect(source).toContain('<script defer src={APPROVED_CAPTURE_JS} />');
      expect(source).toContain("cleanupCapture();");
    }
    expect(read("client/src/pages/Guides.tsx")).toContain("}, [markup]);");
    expect(read("client/src/components/ApprovedPublicPage.tsx")).toContain("}, [markup]);");
    expect(read("client/src/components/Footer.tsx")).toContain("initializeApprovedCapture(shell)");
  });

  it("enables and cleans up a locally mounted capture without any network call", () => {
    const button = { disabled: true, removeAttribute: vi.fn() };
    const element = { querySelectorAll: () => [button], addEventListener: vi.fn(), removeEventListener: vi.fn() };
    const fetch = vi.fn();
    vi.stubGlobal("document", { querySelector: () => ({}) });
    vi.stubGlobal("fetch", fetch);
    const cleanup = initializeApprovedCapture(element as unknown as HTMLElement);
    expect(button.disabled).toBe(false);
    expect(button.removeAttribute).toHaveBeenCalledWith("data-capture-uninitialized");
    expect(element.addEventListener).toHaveBeenCalledWith("submit", expect.any(Function));
    cleanup();
    expect(element.removeEventListener).toHaveBeenCalledWith("submit", element.addEventListener.mock.calls[0][1]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("enables guide forms introduced by SPA navigation through existing global delegation", () => {
    let observeChanges!: (records: { addedNodes: unknown[] }[]) => void;
    const listeners = new Map<string, Function>();
    const fetch = vi.fn();
    const context = {
      window: {},
      document: { readyState: "complete", documentElement: {}, querySelectorAll: () => [], addEventListener: (name: string, listener: Function) => listeners.set(name, listener) },
      MutationObserver: class { constructor(callback: typeof observeChanges) { observeChanges = callback; } observe() {} },
      WeakSet,
      fetch,
    };
    runInNewContext(read("client/public" + APPROVED_CAPTURE_JS), context);
    const button = { disabled: true, removeAttribute: vi.fn() };
    observeChanges([{ addedNodes: [{ nodeType: 1, querySelectorAll: () => [button] }] }]);
    expect(button.disabled).toBe(false);
    expect(listeners.has("submit")).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });
});
