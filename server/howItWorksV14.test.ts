import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HOW_IT_WORKS_V14_HTML as html } from "../shared/how-it-works-v14";
import { DEFAULT_OG_IMAGE, ROUTE_META } from "../shared/seo/route-meta";
import { renderSeoHtml } from "./seo/render-seo-html";
import { initializeHowItWorksV14 } from "../client/src/pages/how-it-works-v14.controller";
import { PUBLIC_HEADER_HTML, PUBLIC_FOOTER_HTML } from "../client/src/components/public-shell/publicShellMarkup";
import { injectRoutePreloads } from "./routePreloads";

const seoSpy = vi.hoisted(() => vi.fn());
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => createElement("main", { "data-shared-layout": "true" }, children, createElement("footer", null, "Shared footer")) }));
vi.mock("@/components/SEO", () => ({ default: (props: any) => { seoSpy(props); return null; } }));
beforeEach(() => { vi.stubGlobal("React", React); seoSpy.mockClear(); });
afterEach(() => vi.unstubAllGlobals());

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const digest = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const blocks = (value: string, tag: string) => value.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi")) || [];
const tags = (value: string, tag: string) => value.match(new RegExp(`<${tag}\\b[^>]*>`, "gi")) || [];
const attr = (tag: string, name: string) => tag.match(new RegExp(`(?:^|\\s)${name}=["']([^"']*)["']`, "i"))?.[1];
const text = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const sectionIds = ["overview", "activation", "escalation", "information", "monitoring", "devices", "ecosystem", "reviews", "setup"];
const sections = blocks(html, "section");
const section = (id: string) => sections.find(value => attr(tags(value, "section")[0], "id") === id)!;
const directory = "client/public/how-it-works-v14.20261204";
const prefix = "/how-it-works-v14.20261204/";
const title = "How MySentry Works | MySentry";
const description = "See how MySentry handles emergency alerts, safety checks, fall and crash detection, and 24/7 professional monitoring using compatible devices you already own.";
const storeUrls = [
  "https://apps.apple.com/us/app/mysentry-safety-health/id6740518837",
  "https://play.google.com/store/apps/details?id=com.eagleeye.mysentry",
  "https://ring.com/appstore/mysentry?q=mysen",
];
const controller = read("client/src/pages/how-it-works-v14.controller.ts");
const css = read("client/src/pages/how-it-works-v14.css");

// Fingerprints were taken from the actual supplied implementation/assets files,
// not generated from the installed copy. Tests need no absolute package path.
const assetHashes: Record<string, string> = {
  "devices-apple-user.webp": "192be9c82c1dd00a6080d4f32f53b9a2da69c550a878276eda4b2f8c7d8cec6b",
  "devices-galaxy-user.webp": "e432cb63375cdb261d948ad67d54f824f9e2ec181c15bf87eb88a1a808aa4920",
  "devices-phones-user.webp": "654ac6833357a3d789280e75c00e1e21cf676798248022772d7b67b5cafd1c99",
  "monitoring-station-v8.webp": "4fee70730bcd3b1a9c86e59290e77492afab379a1654f0b05ec20f713ab852e9",
  "partner-portal-v8.webp": "e7fb4ef6b54e7b42e43d7f031bed47c65381a74258217d2a7776b6547b316e17",
  "visual-025f1e36caf5-420w.webp": "4eac2711fb25c891ec6646b9add68547ca825e08f9b35d8d697d50260a495e47",
  "visual-025f1e36caf5.webp": "025f1e36caf5d95e99520543676f1d9552b6853410d8d5f3299401dba66a096d",
  "visual-11306b6345d1.webp": "11306b6345d14e0175ab5f0e8536b2b206ec6b322c12780b3cac765c127d2fad",
  "visual-1b731c5ccf28.webp": "1b731c5ccf280bf827fc4a31914a2df1c7ac2ac0e5056f36cce1eeb4d688816c",
  "visual-32b85fd9f9df.webp": "32b85fd9f9dfe88aa5086fb19bf89101b3e9d571c6f6697808f2b82d19b3131a",
  "visual-3b63dcf66484.webp": "3b63dcf66484c016ee596cb0e409bafb5c98c05a1d0721eee1c22a8330d7200c",
  "visual-5033f7759476.webp": "5033f7759476d116c69b23c9dfaacf89c21c1f6260306782fbc90e192bd40852",
  "visual-514ca41808e1.webp": "514ca41808e12c527f2c24a57c8dc1ae65f7d77c0b43eeed69e84d7aa206debc",
  "visual-67b8c17e0d14.webp": "67b8c17e0d14466af8e4855dbd6bfd15ee060b4e121fc92c85b4c3feccf379ab",
  "visual-72bbf392c646.webp": "72bbf392c64669d977a41537eba393437a55cf4c954faafe6caaf4d0890e2a58",
  "visual-7f7041c10f1a.webp": "7f7041c10f1a26b3ded2c7346a24cfb4717419c3529eb6a9b9eada72d2e53ba6",
  "visual-892aa163a764.webp": "892aa163a764d589758f1111d35dd10149280c431363d1fb199227dd5d0b78a1",
  "visual-e8a547b3647f.webp": "e8a547b3647f27f7b27cf5297667b3d8f3b7e3dfb366448983b97d9a73aa3fa5",
};
// Normalized visible section copy from the supplied V14, with only the verified
// reviewer-name correction. New accessibility controls do not replace this copy.
const copyHashes: Record<string, string> = {
  overview: "663e2a52aa13b8c7af1386ab867cd367dea9e4a9c6af1dc89a3cd60455bc022e",
  activation: "dae450bbc5f6596463b7d868ae2994b1206099147ea68f90c7c1823df923750d",
  escalation: "3b462ce02000d4cd7cf94e3d2dca846afa12ce33383ac18bdbed9e5248861901",
  information: "d1b4c1715a80a67941eed4358a8370f69bb0d597841d715f9fb74c57553925f3",
  monitoring: "b5ca3e28574d24f6c32ffd369387aee115b47913ad6b1fef828057356717d22b",
  devices: "c5b31529b0cef0aaf7c968262fe0404b56309eaf2d1a35dff4f78a573131e77c",
  ecosystem: "d027a10ab99e93a847f81251752253eacfa2a2a3367cd741bd8ef87bff420204",
  reviews: "6292f78810ae7707c60da941ffc9bb4a5a842ce39707057f3887751de27f7606",
  setup: "81372de3331d3cab9f5df90557abdf512edbc514fb5146ddd7fc9467bc35dfe0",
};

// A deliberately small, local EventTarget/DOM fixture: no browser, network,
// application providers or production alert/lead mutations are initialized.
function controllerHarness(reduce = false) {
  class Element {
    attrs = new Map<string, string>();
    selectors = new Map<string, Element[]>();
    events = new Map<string, Set<(event: any) => void>>();
    children: Element[] = [];
    parent: Element | null = null;
    dataset: Record<string, string> = {};
    textContent = "";
    type = "";
    hidden = false;
    isConnected = true;
    open = false;
    ownerDocument: any;
    get id() { return this.getAttribute("id") || ""; }
    set id(value: string) { this.setAttribute("id", value); }
    get className() { return this.getAttribute("class") || ""; }
    set className(value: string) { this.setAttribute("class", value); }
    getAttribute(name: string) { return this.attrs.get(name) ?? null; }
    setAttribute(name: string, value: string) { this.attrs.set(name, String(value)); }
    removeAttribute(name: string) { this.attrs.delete(name); }
    classList = {
      contains: (name: string) => this.className.split(/\s+/).includes(name),
      toggle: (name: string, on: boolean) => {
        const names = new Set(this.className.split(/\s+/).filter(Boolean));
        if (on) names.add(name); else names.delete(name);
        this.className = [...names].join(" ");
      },
    };
    querySelector(selector: string) { return this.querySelectorAll(selector)[0] || null; }
    querySelectorAll(selector: string) { return this.selectors.get(selector) || []; }
    append(child: Element) { child.parent = this; this.children.push(child); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); }
    contains(child: Element): boolean { return child === this || this.children.some(value => value.contains(child)); }
    closest() { return null; }
    getClientRects() { return [{}]; }
    getBoundingClientRect() { return { top: 0, left: 0, right: 100, bottom: 100, height: 100 }; }
    focus() { doc.activeElement = this; }
    showModal() { this.open = true; this.setAttribute("open", ""); }
    close() { this.open = false; this.removeAttribute("open"); this.dispatch("close"); }
    addEventListener(name: string, fn: (event: any) => void) {
      if (!this.events.has(name)) this.events.set(name, new Set());
      this.events.get(name)!.add(fn);
    }
    removeEventListener(name: string, fn: (event: any) => void) { this.events.get(name)?.delete(fn); }
    dispatch(name: string, data: Record<string, unknown> = {}) {
      const event = { target: this, preventDefault: vi.fn(), ...data };
      this.events.get(name)?.forEach(fn => fn(event));
      return event;
    }
  }
  const all: Element[] = [];
  const element = (id = "") => {
    const el = new Element();
    if (id) el.id = id;
    all.push(el);
    return el;
  };
  const root = element(); root.className = "hiw-v14";
  const doc = Object.assign(element(), { activeElement: null as Element | null, hidden: false, defaultView: null as any });
  const win = Object.assign(element(), { innerWidth: 390, innerHeight: 800, HTMLElement: Element, Element, Node: Element });
  const reduced = Object.assign(element(), { matches: reduce });
  const desktop = Object.assign(element(), { matches: false });
  const timers = new Map<number, () => void>();
  const frames = new Map<number, () => void>();
  let next = 0;
  const observers: Observer[] = [];
  class Observer {
    targets = new Set<Element>();
    disconnected = false;
    constructor(readonly callback: (entries: any[]) => void) { observers.push(this); }
    observe(el: Element) { this.targets.add(el); }
    disconnect() { this.targets.clear(); this.disconnected = true; }
    emit(el: Element, visible = true) {
      if (this.targets.has(el)) this.callback([{ target: el, isIntersecting: visible, intersectionRatio: visible ? 1 : 0 }]);
    }
  }
  Object.assign(win, {
    matchMedia: (query: string) => query.includes("reduced-motion") ? reduced : desktop,
    IntersectionObserver: Observer,
    ResizeObserver: Observer,
    setTimeout: (callback: () => void) => { timers.set(++next, callback); return next; },
    clearTimeout: (id: number) => timers.delete(id),
    requestAnimationFrame: (callback: () => void) => { frames.set(++next, callback); return next; },
    cancelAnimationFrame: (id: number) => frames.delete(id),
  });
  doc.defaultView = win;
  Object.assign(doc, { createElement: () => { const el = element(); el.ownerDocument = doc; return el; } });
  const sim = element("sim"); sim.setAttribute("data-state", "pending");
  const prompt = element("prompt"); prompt.className = "prompt-card";
  const explanation = element();
  const choices = ["safe", "help", "timeout"].map(state => { const el = element(); el.dataset.outcome = state; return el; });
  const icon = element("prompt-icon"); icon.textContent = "!";
  const label = element("prompt-label"); label.textContent = "SAFETY CHECK";
  const heading = element("prompt-title"); heading.textContent = "Are you safe?";
  const trial = element();
  const dialog = element("trialdialog");
  const close = element();
  const links = storeUrls.map(url => { const el = element(); el.setAttribute("href", url); return el; });
  links.forEach(link => dialog.append(link)); dialog.append(close);
  dialog.selectors.set(".close", [close]);
  dialog.selectors.set("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])", [close, ...links]);
  [sim, prompt, explanation, icon, label, heading, trial, dialog, ...choices].forEach(el => root.append(el));
  for (const [selector, values] of [
    ["#sim", [sim]], ["#prompt", [prompt]], ["#prompt-icon", [icon]],
    ["#prompt-label", [label]], ["#prompt-title", [heading]],
    ["#escalation .sim-explain", [explanation]], ["#escalation .outcome-choice", choices],
    ["#trialdialog", [dialog]], [".trial", [trial]],
  ] as Array<[string, Element[]]>) root.selectors.set(selector, values);
  all.forEach(el => { el.ownerDocument = doc; });
  const snapshot = () => all.slice(0, originalCount).map(el => ({ attrs: [...el.attrs], text: el.textContent, children: el.children.slice() }));
  const originalCount = all.length;
  const original = snapshot();
  const initialize = () => initializeHowItWorksV14(root as unknown as HTMLElement);
  const visible = () => observers.forEach(observer => observer.emit(sim));
  return { root, doc, sim, choices, heading, trial, dialog, close, explanation, timers, frames, observers, reduced, all, original, snapshot, initialize, visible };
}

describe("December 4 supplied How It Works V14", () => {
  it("renders nine sections in supplied order, one H1, unique IDs and no duplicated shell", async () => {
    const { default: HowItWorks } = await import("../client/src/pages/HowItWorks");
    const rendered = renderToStaticMarkup(createElement(HowItWorks));
    expect(tags(rendered, "section").map(tag => attr(tag, "id"))).toEqual(sectionIds);
    expect(blocks(rendered, "h1").map(text)).toEqual(["Your everyday devices. A complete safety service."]);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(ids.length).toBe(new Set(ids).size);
    expect(rendered).toContain('data-shared-layout="true"');
    expect(blocks(rendered, "footer")).toEqual(["<footer>Shared footer</footer>"]);
    expect(rendered.indexOf("<footer>")).toBeGreaterThan(rendered.indexOf('id="setup"'));
    expect(html).not.toMatch(/<(?:html|head|body|header|footer|script|style)\b/i);
    const source = read("client/src/pages/HowItWorks.tsx");
    for (const dependency of ["@/components/Layout", "@/components/SEO", "@shared/how-it-works-v14", "./how-it-works-v14.css", "./how-it-works-v14.controller"]) expect(source).toContain(dependency);
    expect(source).not.toMatch(/CampaignPage|@\/data\/campaign\/how-it-works/);
    expect(source).toContain("const disposePage = initializeHowItWorksV14(root.current)");
    expect(source).toContain("const disposeMobile = initializeHowItWorksMobile(root.current)");
    expect(source).toMatch(/disposePage\(\);\s+disposeMobile\(\)/);
    expect(seoSpy).toHaveBeenCalledTimes(1);
  });

  it.each(sectionIds)("preserves supplied visible copy for %s", id => {
    expect(digest(text(section(id))), id).toBe(copyHashes[id]);
  });

  it("keeps exact route metadata and complete nine-section SSR fallback without a browser or database", () => {
    expect(ROUTE_META["/how-it-works"]).toEqual({ title, description });
    const rendered = renderSeoHtml('<html><head><title>Default</title></head><body><div id="root"></div></body></html>', {
      title, description, ogType: "website", ogImage: DEFAULT_OG_IMAGE,
      canonicalPath: "/how-it-works", robots: "index,follow", found: true,
      routeType: "static", heading: title, summary: description,
    });
    expect(blocks(rendered, "title")).toEqual([`<title data-rh="true">${title}</title>`]);
    expect(rendered).not.toContain("MySentry | MySentry");
    for (const selector of ['name="description"', 'property="og:description"', 'name="twitter:description"']) expect(rendered).toContain(`${selector} content="${description}"`);
    expect(rendered).toContain('rel="canonical" href="https://mysentry.ai/how-it-works"');
    expect(rendered).toContain('data-ssr-fallback="true" class="hiw-v14"');
    expect(tags(rendered, "section").map(tag => attr(tag, "id"))).toEqual(sectionIds);
    expect(blocks(rendered, "h1").map(text)).toEqual(["Your everyday devices. A complete safety service."]);
    expect(tags(rendered, "img")).toHaveLength(24);
    expect(rendered).toContain("Timmy L Brookshire");
    expect(rendered).not.toMatch(/aggregateRating|reviewCount|ratingValue/);
  });

  it("loads fallback styles without JavaScript only on How, preserving other-route preload behavior", () => {
    const template = "<html><head></head><body></body></html>";
    const files = ["/_app/HowItWorks-v14.css", "/_app/HowItWorks-v14.js"];
    const routes = ["/how-it-works", "/nurses", "/families"].map(pattern => ({ pattern, files }));
    for (const pathname of ["/how-it-works", "/how-it-works/"]) {
      const rendered = injectRoutePreloads(template, pathname, routes);
      expect(rendered).toContain('<link rel="stylesheet" href="/_app/HowItWorks-v14.css">');
      expect(rendered).toContain('<link rel="modulepreload" crossorigin href="/_app/HowItWorks-v14.js">');
      expect(injectRoutePreloads(rendered, pathname, routes)).toBe(rendered);
    }
    for (const pathname of ["/nurses", "/families"]) {
      const rendered = injectRoutePreloads(template, pathname, routes);
      expect(rendered).toContain('<link rel="preload" as="style" href="/_app/HowItWorks-v14.css">');
      expect(rendered).not.toContain('rel="stylesheet"');
    }
    for (const pathname of ["/", "/admin", "/not-found"]) expect(injectRoutePreloads(template, pathname, routes)).toBe(template);
  });

  it("preserves 26 image placements and all 18 exact source asset files including responsive hero", () => {
    const images = tags(html, "img");
    // The supplied 26-image page includes its two shell logos. Keep the shared
    // shell rather than incorrectly duplicating those logos in main or dialog.
    expect(images).toHaveLength(24);
    expect(tags(PUBLIC_HEADER_HTML + PUBLIC_FOOTER_HTML, "img")).toHaveLength(2);
    expect(tags(PUBLIC_HEADER_HTML + html + PUBLIC_FOOTER_HTML, "img")).toHaveLength(26);
    expect(sections.map(value => tags(value, "img").length)).toEqual([2, 3, 0, 0, 1, 4, 4, 4, 3]);
    expect(tags(blocks(html, "dialog")[0], "img")).toHaveLength(3);
    expect(images.map(image => attr(image, "src")?.slice(prefix.length))).toEqual([
      "visual-025f1e36caf5.webp", "monitoring-station-v8.webp",
      "visual-1b731c5ccf28.webp", "visual-892aa163a764.webp", "visual-7f7041c10f1a.webp",
      "monitoring-station-v8.webp", "devices-phones-user.webp", "devices-apple-user.webp",
      "devices-galaxy-user.webp", "visual-72bbf392c646.webp", "visual-1b731c5ccf28.webp",
      "visual-892aa163a764.webp", "monitoring-station-v8.webp", "partner-portal-v8.webp",
      "visual-e8a547b3647f.webp", "visual-11306b6345d1.webp", "visual-32b85fd9f9df.webp",
      "visual-514ca41808e1.webp", "visual-5033f7759476.webp", "visual-67b8c17e0d14.webp",
      "visual-3b63dcf66484.webp", "visual-5033f7759476.webp", "visual-67b8c17e0d14.webp",
      "visual-3b63dcf66484.webp",
    ]);
    const sources = new Set<string>();
    for (const image of images) {
      const src = attr(image, "src")!;
      expect(src).toMatch(/^\/how-it-works-v14\.20261204\/[\w.-]+\.webp$/);
      expect(attr(image, "alt")?.trim(), src).toBeTruthy();
      expect(Number(attr(image, "width")), src).toBeGreaterThan(0);
      expect(Number(attr(image, "height")), src).toBeGreaterThan(0);
      sources.add(src.slice(prefix.length));
      for (const candidate of (attr(image, "srcset") || "").split(",").filter(Boolean)) {
        const responsive = candidate.trim().split(/\s+/)[0];
        expect(responsive).toMatch(/^\/how-it-works-v14\.20261204\/[\w.-]+\.webp$/);
        sources.add(responsive.slice(prefix.length));
      }
    }
    expect([...sources].sort()).toEqual(Object.keys(assetHashes).sort());
    expect(readdirSync(path.join(root, directory)).sort()).toEqual(Object.keys(assetHashes).sort());
    expect(Object.keys(assetHashes)).toHaveLength(18);
    for (const [file, expected] of Object.entries(assetHashes)) expect(digest(readFileSync(path.join(root, directory, file))), file).toBe(expected);
    const ikarya = images.find(tag => attr(tag, "alt") === "Ikarya Watch product photo")!;
    expect(attr(ikarya, "src")).toBe(`${prefix}visual-72bbf392c646.webp`);
    expect(section("devices")).toContain("COMING SOON");
    expect(html + css).not.toMatch(/data:image|;base64|(?:src|srcset)=["'](?:https?:)?\/\//i);
  });

  it("keeps the three information SVG canvases valid and preserves supplied illustration geometry", () => {
    const illustrations = tags(section("information"), "svg").filter(tag => attr(tag, "xmlns"));
    expect(illustrations).toHaveLength(3);
    for (const svg of illustrations) {
      expect(attr(svg, "viewBox")).toBe("0 0 300 190");
      const numbers = attr(svg, "viewBox")!.split(/\s+/).map(Number);
      expect(numbers).toHaveLength(4);
      expect(numbers.every(Number.isFinite)).toBe(true);
      expect(numbers[2]).toBeGreaterThan(0);
      expect(numbers[3]).toBeGreaterThan(0);
      expect(attr(svg, "aria-hidden")).toBe("true");
    }
    for (const svg of tags(html, "svg")) expect(attr(svg, "viewBox")).toMatch(/^\d+ \d+ \d+ \d+$/);
    expect(section("information")).toContain('class="v14-pin"');
    expect(section("information")).toContain('class="v14-camera"');
    expect(section("information")).toContain('class="v14-charge"');
  });

  it("uses only page-scoped CSS, including media rules, and prefixes every keyframe name", () => {
    const ast = postcss.parse(css);
    let ruleCount = 0;
    const keyframes = new Set<string>();
    ast.walkAtRules(rule => {
      if (/keyframes$/i.test(rule.name)) {
        expect(rule.params).toMatch(/^hiw-/);
        keyframes.add(rule.params);
      }
      expect(rule.name).not.toBe("import");
    });
    ast.walkRules(rule => {
      if (rule.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return;
      ruleCount++;
      for (const selector of rule.selectors) expect(selector, `unscoped CSS: ${selector}`).toMatch(/^\.hiw-v14(?:$|[\s.:#\[>+~])/);
    });
    expect(ruleCount).toBeGreaterThan(100);
    expect(keyframes.size).toBeGreaterThan(0);
    ast.walkDecls(declaration => {
      if (!/^(?:-webkit-)?animation(?:-name)?$/.test(declaration.prop)) return;
      for (const name of keyframes) {
        const original = name.replace(/^hiw-/, "");
        expect(declaration.value.split(/[\s,]+/), `unprefixed animation ${original}`).not.toContain(original);
      }
    });
    expect(css).toContain("prefers-reduced-motion");
    expect(css).not.toMatch(/url\(\s*["']?(?:https?:|\/\/|data:)/i);
  });

  it("uses the verified review only and labels the four static examples as illustrative use cases", () => {
    const reviews = section("reviews");
    expect(blocks(reviews, "blockquote").map(text)).toEqual(["“great app great customer support when messaging friendly and nice people”"]);
    expect(reviews).toContain("Timmy L Brookshire");
    expect(reviews).not.toContain("<b>Timmy Brookshire</b>");
    expect(reviews).toContain("Published US App Store review");
    expect(reviews).toContain("Illustrative use cases");
    expect(blocks(reviews, "article")).toHaveLength(4);
    expect(blocks(reviews, "article").every(value => !/<blockquote|class="(?:review-stars|stars)"/.test(value))).toBe(true);
    expect(reviews).not.toMatch(/data-rail|data-auto|data-prev|data-next|Fictional|Sarah M\.|Robert T\.|Jessica L\./);
  });

  it("provides final and modal links to all three real stores, not placeholder Ring routes", () => {
    const finalLinks = blocks(section("setup"), "a").filter(value => tags(value, "img").length);
    expect(finalLinks.map(value => attr(tags(value, "a")[0], "href"))).toEqual(storeUrls);
    const dialogs = blocks(html, "dialog");
    expect(dialogs).toHaveLength(1);
    const dialog = dialogs[0];
    expect(attr(tags(dialog, "dialog")[0], "aria-labelledby")).toBe("dialogtitle");
    expect(dialog).toContain('id="dialogtitle"');
    expect(tags(dialog, "a").map(value => attr(value, "href"))).toEqual(storeUrls);
    expect(tags(dialog, "a").every(value => attr(value, "href") !== "/integrations/ring")).toBe(true);
    expect(html.match(/href="https:\/\/ring\.com\/appstore\/mysentry"/g)).toHaveLength(2);
    expect(html).not.toMatch(/href=["'](?:#|javascript:|https:\/\/ring\.com\/appstore\/mysentry\?)/i);
    expect(tags(html, "button").filter(value => attr(value, "class")?.split(/\s+/).includes("trial"))).toHaveLength(2);
    expect(controller).toContain(".trial");
    expect(controller).toContain("showModal");
    expect(controller).toContain('"Escape"');
    expect(controller).toContain('"Tab"');
  });

  it("updates only local simulation state, supports explicit pause, and restores a clean Strict Mode remount", () => {
    const h = controllerHarness();
    const dispose = h.initialize();
    h.visible();
    expect(h.timers.size).toBe(1);
    const toggle = h.explanation.children[0];
    expect(toggle.textContent).toBe("Pause animation");
    toggle.dispatch("click");
    expect(h.timers.size).toBe(0);
    expect(toggle.textContent).toBe("Resume animation");
    toggle.dispatch("click");
    expect(h.timers.size).toBe(1);
    h.choices[1].dispatch("click");
    expect(h.sim.getAttribute("data-state")).toBe("help");
    expect(h.heading.textContent).toBe("Panic Alarm");
    expect(h.choices[1].getAttribute("aria-pressed")).toBe("true");
    expect(h.timers.size).toBe(0);
    expect(toggle.textContent).toBe("Resume animation");
    dispose();
    dispose(); // Disposal is deliberately idempotent.
    expect(h.timers.size).toBe(0);
    expect(h.frames.size).toBe(0);
    expect(h.observers.every(observer => observer.disconnected)).toBe(true);
    expect(h.all.every(el => [...el.events.values()].every(listeners => listeners.size === 0))).toBe(true);
    expect(h.snapshot()).toEqual(h.original);
    const again = h.initialize();
    expect(h.explanation.children).toHaveLength(1);
    again();
    expect(h.snapshot()).toEqual(h.original);
  });

  it("keeps reduced-motion and hidden simulations stopped without disabling manual outcomes", () => {
    const h = controllerHarness(true);
    const dispose = h.initialize();
    h.visible();
    expect(h.timers.size).toBe(0);
    expect(h.root.classList.contains("motion-paused")).toBe(true);
    h.choices[0].dispatch("click");
    expect(h.sim.getAttribute("data-state")).toBe("safe");
    expect(h.heading.textContent).toBe("You’re safe.");
    h.doc.hidden = true;
    h.doc.dispatch("visibilitychange");
    expect(h.timers.size).toBe(0);
    expect(h.frames.size).toBe(0);
    dispose();
  });

  it("opens the store modal on a real CTA, closes on Escape and returns focus without a submission", () => {
    const h = controllerHarness();
    const dispose = h.initialize();
    const event = h.trial.dispatch("click");
    expect(event.preventDefault).toHaveBeenCalled();
    expect(h.dialog.open).toBe(true);
    expect(h.dialog.getAttribute("aria-modal")).toBe("true");
    expect(h.doc.activeElement).toBe(h.close);
    h.dialog.dispatch("keydown", { key: "Escape" });
    expect(h.dialog.open).toBe(false);
    expect(h.doc.activeElement).toBe(h.trial);
    h.trial.dispatch("click");
    h.close.dispatch("click");
    expect(h.dialog.open).toBe(false);
    dispose();
    expect(h.snapshot()).toEqual(h.original);
  });

  it("keeps four keyboard-accessible rails, local-only safety states, pause controls and lifecycle cleanup", () => {
    const rails = tags(html, "div").filter(value => attr(value, "data-rail") !== undefined);
    expect(rails).toHaveLength(4);
    for (const id of ["triggers", "info-track", "device-track", "eco-track"]) {
      const track = tags(html, "div").find(value => attr(value, "id") === id)!;
      expect(attr(track, "role")).toBe("region");
      expect(attr(track, "tabindex")).toBe("0");
      expect(attr(track, "aria-label")).toBeTruthy();
      expect(tags(html, "button").filter(value => attr(value, "aria-controls") === id)).toHaveLength(2);
    }
    expect(tags(section("escalation"), "button").map(value => attr(value, "data-outcome")).filter(Boolean)).toEqual(["safe", "help", "timeout"]);
    for (const feature of ["ArrowRight", "ArrowLeft", "Home", "End", "Pause animation", "Resume animation", "aria-pressed", "visibilitychange", "prefers-reduced-motion", "removeEventListener", "disconnect()", "clearTimeout", "cancelAnimationFrame"]) expect(controller).toContain(feature);
    expect(controller).toMatch(/return\s*\(\)\s*=>\s*\{/);
    expect(controller).not.toMatch(/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|geolocation|localStorage|sessionStorage)\b|\btrpc\.|https?:\/\//);
    expect(html).not.toMatch(/\son\w+\s*=|<form\b|<iframe\b|<script\b/i);
    const ast = ts.createSourceFile("controller.ts", controller, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    expect(ast.statements.filter(ts.isImportDeclaration)).toHaveLength(0);
    expect(text(section("setup"))).toContain("Monitoring reviews eligible alerts, not continuous surveillance.");
    expect(text(section("setup"))).toContain("Emergency response and arrival are not guaranteed.");
  });
});
