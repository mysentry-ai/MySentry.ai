import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { runInNewContext } from "node:vm";
import postcss, { type Node } from "postcss";

const root = path.resolve(import.meta.dirname, "..");
const directory = "client/public/homepage-v14.20261203/";
const htmlPath = "client/public/mysentry-homepage-v14.html";
const read = (name: string) => readFileSync(path.join(root, name), "utf8");
const baseline = (name: string) => execFileSync("git", ["show", `e80db742:${name}`], { cwd: root });
const home = read(htmlPath);
const css = read(directory + "mobile-cards.css");
const script = read(directory + "mobile-cards.js");
const mobileQuery = "(max-width:760px), (min-width:761px) and (max-width:980px) and (max-height:500px) and (hover:none) and (pointer:coarse)";
const block = (source: string, tag: string) => source.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?</${tag}>`))![0];
const compact = (value: string) => value.replace(/\s+/g, "").toLowerCase();

function isMobileOnly(params: string) {
  return params.split(",").every(branch => {
    const value = compact(branch);
    return value.includes("(max-width:760px)") || [
      "(min-width:761px)", "(max-width:980px)", "(max-height:500px)", "(hover:none)", "(pointer:coarse)",
    ].every(gate => value.includes(gate));
  });
}

function mobileAncestor(node: Node) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type === "atrule" && parent.name === "media" && isMobileOnly(parent.params)) return true;
  }
  return false;
}

const declarations = (selector: string, property: string) => {
  const values: string[] = [];
  postcss.parse(css).walkRules(rule => {
    if (rule.selector.includes(selector)) rule.walkDecls(property, declaration => { values.push(declaration.value); });
  });
  return values;
};

type Handler = (event: Record<string, any>) => void;
class TestElement {
  attributes = new Map<string, string>();
  children: TestElement[] = [];
  parent: TestElement | null = null;
  dataset: Record<string, string> = {};
  listeners = new Map<string, Set<Handler>>();
  textContent = "";
  type = "";
  value = "";
  min = "";
  max = "";
  step = "";
  disabled = false;
  offsetLeft = 0;
  scrollLeft = 0;
  scrollCalls: Array<{ left: number; behavior: string }> = [];
  style = Object.assign({} as Record<string, any>, {
    setProperty: (key: string, value: string) => { this.style[key] = String(value); },
    getPropertyValue: (key: string) => this.style[key] || "",
    removeProperty: (key: string) => { const value = this.style[key] || ""; delete this.style[key]; return value; },
  });
  constructor(readonly tagName = "div") {}
  get id() { return this.getAttribute("id") || ""; }
  set id(value: string) { this.setAttribute("id", value); }
  get className() { return this.getAttribute("class") || ""; }
  set className(value: string) { this.setAttribute("class", value); }
  classList = {
    add: (name: string) => { this.className = [...new Set([...this.className.split(" ").filter(Boolean), name])].join(" "); },
    remove: (name: string) => { this.className = this.className.split(" ").filter(item => item !== name).join(" "); },
    contains: (name: string) => this.className.split(" ").includes(name),
  };
  getAttribute(key: string) { return this.attributes.get(key) ?? null; }
  setAttribute(key: string, value: string) {
    this.attributes.set(key, String(value));
    if (["type", "value", "min", "max", "step"].includes(key)) (this as any)[key] = String(value);
  }
  removeAttribute(key: string) { this.attributes.delete(key); }
  append(...elements: TestElement[]) { elements.forEach(element => { element.parent = this; this.children.push(element); }); }
  after(element: TestElement) {
    element.parent = this.parent;
    this.parent!.children.splice(this.parent!.children.indexOf(this) + 1, 0, element);
  }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); this.parent = null; }
  querySelector(selector: string): TestElement | null { return this.querySelectorAll(selector)[0] || null; }
  querySelectorAll(selector: string): TestElement[] {
    return this.children.flatMap(child => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]);
  }
  matches(selector: string) {
    return selector.split(",").some(part => {
      const value = part.trim();
      if (value.startsWith(".")) return this.className.split(" ").includes(value.slice(1));
      const input = value.match(/^input\[type=['"]?([^'"\]]+)['"]?\]$/);
      return input ? this.tagName === "input" && this.type === input[1] : value === this.tagName;
    });
  }
  contains(element: TestElement): boolean { return element === this || this.children.some(child => child.contains(element)); }
  addEventListener(type: string, handler: Handler) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(handler);
  }
  removeEventListener(type: string, handler: Handler) { this.listeners.get(type)?.delete(handler); }
  dispatch(type: string, event: Record<string, any> = {}) {
    this.listeners.get(type)?.forEach(handler => handler({ target:this, preventDefault() {}, ...event }));
  }
  scrollTo(options: { left: number; behavior: string }) {
    this.scrollCalls.push({ ...options }); this.scrollLeft = options.left; this.dispatch("scroll");
  }
}

function harness(phone = true, reduce = false, initiallyVisible = true) {
  const body = new TestElement("body");
  const selectors = ["#problem .scenarios", "#features .peace-coverflow-stage", "#pricing .plans"];
  const rails = [3, 8, 3].map((count, group) => {
    const rail = new TestElement(); rail.className = ["scenarios", "peace-coverflow-stage", "plans"][group];
    if (group === 1) { rail.id = "original-features"; rail.setAttribute("aria-label", "Original feature label"); }
    for (let i = 0; i < count; i++) {
      const slide = new TestElement("article"); slide.className = ["scenario", "peace-step", "plan"][group]; slide.offsetLeft = 18 + i * 320;
      const heading = new TestElement("h3"); heading.textContent = `Original heading ${group}-${i}`;
      slide.append(heading, new TestElement("button")); rail.append(slide);
    }
    rail.children[0].setAttribute("role", "article"); body.append(rail); return rail;
  });
  const snapshot = (element: TestElement): unknown => ({ attributes:[...element.attributes], dataset:{ ...element.dataset }, text:element.textContent, children:element.children.map(snapshot) });
  const before = snapshot(body);
  const mobile = Object.assign(new TestElement(), { matches:phone });
  const reduced = Object.assign(new TestElement(), { matches:reduce });
  const globalEvents = new TestElement();
  const document = Object.assign(new TestElement(), {
    hidden:false,
    get visibilityState() { return this.hidden ? "hidden" : "visible"; },
    querySelector: (selector: string) => rails[selectors.indexOf(selector)] || null,
    createElement: (tag: string) => new TestElement(tag),
    getElementById: (id: string) => [body, ...body.querySelectorAll("div,article,h3,button,input,p")].find(element => element.id === id) || null,
  });
  const frames = new Map<number, () => void>(); let nextFrame = 0;
  const timers = new Map<number, { at: number; callback: () => void; interval: number }>();
  let now = 0; let nextTimer = 0;
  const schedule = (callback: () => void, delay = 0, interval = 0) => {
    timers.set(++nextTimer, { at:now + delay, callback, interval }); return nextTimer;
  };
  const observers: FakeIntersectionObserver[] = [];
  class FakeIntersectionObserver {
    targets = new Set<TestElement>();
    disconnected = false;
    constructor(readonly callback: (entries: Array<Record<string, any>>) => void) { observers.push(this); }
    observe(target: TestElement) { this.targets.add(target); }
    unobserve(target: TestElement) { this.targets.delete(target); }
    disconnect() { this.targets.clear(); this.disconnected = true; }
  }
  const flush = () => { const pending = [...frames.values()]; frames.clear(); pending.forEach(callback => callback()); };
  const setVisible = (rail: TestElement, visible: boolean) => observers.forEach(observer => {
    if (observer.targets.has(rail)) observer.callback([{ target:rail, isIntersecting:visible, intersectionRatio:visible ? 1 : 0 }]);
  });
  const mediaQueries: string[] = [];
  const context = {
    document,
    location: { hash:"" },
    matchMedia: (query: string) => { mediaQueries.push(query); return query === mobileQuery ? mobile : reduced; },
    IntersectionObserver: FakeIntersectionObserver,
    requestAnimationFrame: (callback: () => void) => { frames.set(++nextFrame, callback); return nextFrame; },
    cancelAnimationFrame: (id: number) => { frames.delete(id); },
    addEventListener: globalEvents.addEventListener.bind(globalEvents),
    removeEventListener: globalEvents.removeEventListener.bind(globalEvents),
    setTimeout: (callback: () => void, delay: number) => schedule(callback, delay),
    clearTimeout: (id: number) => { timers.delete(id); },
    setInterval: (callback: () => void, delay: number) => schedule(callback, delay, delay),
    clearInterval: (id: number) => { timers.delete(id); },
  };
  runInNewContext(script, context);
  if (initiallyVisible) rails.forEach(rail => setVisible(rail, true));
  return {
    body, rails, before, reduced, mediaQueries, frames, globalEvents, document, timers, observers, context,
    snapshot: () => snapshot(body),
    setMobile(value: boolean) { Object.assign(mobile, { matches:value }); mobile.dispatch("change"); if (value) rails.forEach(rail => setVisible(rail, true)); },
    setReduced(value: boolean) { Object.assign(reduced, { matches:value }); reduced.dispatch("change"); },
    setHidden(value: boolean) { document.hidden = value; document.dispatch("visibilitychange"); },
    setVisible,
    advance(milliseconds: number) {
      const target = now + milliseconds;
      let runs = 0;
      while (true) {
        const next = [...timers.entries()].filter(([, timer]) => timer.at <= target).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        if (++runs > 10000) throw new Error("Runaway carousel timer");
        const [id, timer] = next; now = timer.at; timers.delete(id);
        if (timer.interval) timers.set(id, { ...timer, at:now + timer.interval });
        timer.callback(); flush();
      }
      now = target;
    },
    flush,
    controls: (rail: TestElement) => rail.parent!.children[rail.parent!.children.indexOf(rail) + 1],
  };
}

const scroller = (controls: TestElement) => controls.querySelector(".mobile-card-scroller")!;
const rotation = (controls: TestElement) => controls.querySelector(".mobile-card-rotation")!;
function choose(controls: TestElement, index: number) {
  const range = scroller(controls); range.value = String(Number(range.min) + index); range.dispatch("input");
}

function expectIndex(h: ReturnType<typeof harness>, rail: TestElement, index: number) {
  const controls = h.controls(rail);
  expect(controls.querySelector(".mobile-card-count")!.textContent).toBe(`${index + 1} / ${rail.children.length}`);
  expect(Number(scroller(controls).value)).toBe(Number(scroller(controls).min) + index);
  expect(rail.dataset.mobileActive).toBe(String(index + 1));
  expect(scroller(controls).style.getPropertyValue("--position")).toBe(`${index / Math.max(1, rail.children.length - 1) * 100}%`);
  expect(scroller(controls).getAttribute("aria-valuetext")).toBe(`${index + 1} of ${rail.children.length}: ${rail.children[index].querySelector("h3")!.textContent}`);
}

describe("V14 native mobile card rails with locked desktop", () => {
  it("keeps every original main, header and footer byte against the approved pre-carousel baseline", () => {
    const before = baseline(htmlPath).toString("utf8");
    for (const tag of ["main", "header", "footer"]) expect(block(home, tag)).toBe(block(before, tag));
  });

  it("adds only the exact versioned external CSS and deferred script outside the original main", () => {
    const addedStyle = '\n<link rel="stylesheet" href="/homepage-v14.20261203/mobile-cards.css?v=single-scroll-20261203" />';
    const addedScript = '<script defer="" src="/homepage-v14.20261203/mobile-cards.js?v=single-scroll-20261203"></script>\n';
    for (const addition of [addedStyle, addedScript]) {
      expect(home.split(addition)).toHaveLength(2);
      expect(block(home, "main")).not.toContain(addition.trim());
    }
    const versioned = '/homepage-v14.20261203/homepage-3.js?v=mobile-cards-20261203';
    expect(home.split(versioned)).toHaveLength(2);
    expect(home.replace(addedStyle, "").replace(addedScript, "").replace(versioned, '/homepage-v14.20261203/homepage-3.js')).toBe(baseline(htmlPath).toString("utf8"));
    expect(home.indexOf("mobile-cards.css")).toBeGreaterThan(home.indexOf("integration.css"));
    expect(home.indexOf("mobile-cards.js")).toBeGreaterThan(home.indexOf("homepage-3.js"));
  });

  it("leaves desktop DOM and timers untouched and mounts one native range for each original 3, 8 and 3 card rail", () => {
    const h = harness(false);
    expect(h.mediaQueries).toContain(mobileQuery);
    expect(h.snapshot()).toEqual(h.before);
    expect(h.timers.size).toBe(0); expect(h.observers).toHaveLength(0);
    h.advance(10500); expect(h.snapshot()).toEqual(h.before);
    h.setMobile(true);
    expect(h.body.children.filter(element => element.className === "mobile-card-controls")).toHaveLength(3);
    for (const [group, rail] of h.rails.entries()) {
      const count = [3, 8, 3][group];
      expect(rail.children).toHaveLength(count);
      expect(rail.getAttribute("role")).toBe("region");
      expect(rail.getAttribute("aria-roledescription")).toBe("carousel");
      expect(rail.getAttribute("tabindex")).toBe("0");
      expect(rail.getAttribute("aria-label")).toMatch(/swipe|arrow/i);
      for (const [i, slide] of rail.children.entries()) {
        expect(slide.getAttribute("aria-label")).toBe(`${i + 1} of ${count}`);
        expect(slide.querySelector("h3")!.textContent).toBe(`Original heading ${group}-${i}`);
      }
      const controls = h.controls(rail); const range = scroller(controls); const toggle = rotation(controls);
      expect(controls.querySelectorAll('input[type="range"]')).toEqual([range]);
      expect(range.tagName).toBe("input"); expect(range.type).toBe("range");
      expect(Number(range.max) - Number(range.min)).toBe(count - 1); expect(Number(range.step)).toBe(1);
      expect(range.getAttribute("aria-label")).toBeTruthy(); expect(range.getAttribute("aria-controls")).toBe(rail.id);
      expect(controls.querySelectorAll("button")).toEqual([toggle]);
      expect(toggle.type).toBe("button"); expect(toggle.getAttribute("aria-label")).toMatch(/pause/i);
      expect(toggle.getAttribute("aria-controls")).toBe(rail.id);
      expect(controls.querySelector(".mobile-card-dots")).toBeNull();
      expect(controls.querySelector(".mobile-card-dot")).toBeNull();
      expectIndex(h, rail, 0);
    }
    h.globalEvents.dispatch("resize"); h.flush();
    expect(h.body.children.filter(element => element.className === "mobile-card-controls")).toHaveLength(3);
  });

  it("scrubs natively with a range and keeps its value and live count synchronized with nearest-card scrolling", () => {
    const h = harness();
    for (const rail of h.rails) {
      const controls = h.controls(rail); const count = controls.querySelector(".mobile-card-count")!;
      expect(rail.scrollCalls).toHaveLength(0);
      expect(count.getAttribute("role")).toBe("status"); expect(count.getAttribute("aria-live")).toBe("off");
      choose(controls, 1); h.flush();
      expect(rail.scrollCalls.at(-1)).toEqual({ left:320, behavior:"instant" }); expectIndex(h, rail, 1);
      expect(count.getAttribute("aria-live")).toBe("polite");
      choose(controls, rail.children.length - 1); h.flush(); expectIndex(h, rail, rail.children.length - 1);
      rail.scrollLeft = 321; rail.dispatch("scroll"); rail.dispatch("scroll");
      expect(h.frames.size).toBe(1); h.flush(); expectIndex(h, rail, 1);
      expect(rotation(controls).getAttribute("aria-label")).toMatch(/resume/i);
    }
    expect(h.frames.size).toBe(0); expect(h.timers.size).toBe(0);
  });

  it("supports keyboard and reduced-motion scrolling without hijacking form inputs", () => {
    const h = harness(true, true); const rail = h.rails[1];
    choose(h.controls(rail), 1); h.flush();
    expect(rail.scrollCalls.at(-1)).toEqual({ left:320, behavior:"instant" });
    let prevented = 0;
    for (const [key, left] of [["End", 2240], ["Home", 0], ["ArrowRight", 320], ["ArrowLeft", 0]] as const) {
      rail.dispatch("keydown", { key, preventDefault:() => { prevented++; } }); h.flush();
      expect(rail.scrollCalls.at(-1)).toEqual({ left, behavior:"instant" });
    }
    expect(prevented).toBe(4);
    const calls = rail.scrollCalls.length;
    for (const tag of ["input", "textarea", "select"]) rail.dispatch("keydown", { target:new TestElement(tag), key:"End", preventDefault:() => { prevented++; } });
    rail.dispatch("keydown", { key:"End", ctrlKey:true, preventDefault:() => { prevented++; } });
    expect(rail.scrollCalls).toHaveLength(calls); expect(prevented).toBe(4);
    rail.dispatch("focusin", { target:rail.children[4].children[1] }); h.flush();
    expect(rail.scrollCalls.at(-1)).toEqual({ left:1280, behavior:"instant" });
    expect(h.timers.size).toBe(0);
  });

  it("rotates only at the explicit 3500ms boundary and wraps the last original card to the first", () => {
    const h = harness(); const rail = h.rails[0];
    expect(h.timers.size).toBe(3);
    h.advance(3499); expect(rail.scrollCalls).toHaveLength(0); expectIndex(h, rail, 0);
    h.advance(1); expect(rail.scrollCalls.at(-1)).toEqual({ left:320, behavior:"smooth" }); expectIndex(h, rail, 1);
    h.advance(3499); expectIndex(h, rail, 1);
    h.advance(1); expectIndex(h, rail, 2);
    h.advance(3500); expect(rail.scrollCalls.at(-1)).toEqual({ left:0, behavior:"smooth" }); expectIndex(h, rail, 0);
    expect(h.timers.size).toBe(3);
  });

  it("does not start rotation before the visibility observer reports a visible rail", () => {
    const h = harness(true, false, false);
    expect(h.observers).toHaveLength(3);
    expect(h.timers.size).toBe(0); h.advance(7000);
    for (const rail of h.rails) expectIndex(h, rail, 0);
    h.setVisible(h.rails[0], true); expect(h.timers.size).toBe(1);
    h.advance(3499); expectIndex(h, h.rails[0], 0);
    h.advance(1); expectIndex(h, h.rails[0], 1);
    for (const rail of h.rails.slice(1)) expectIndex(h, rail, 0);
  });

  it("clears offscreen and hidden timers without a manual stop and returns with a fresh 3500ms delay", () => {
    const h = harness(); const rail = h.rails[0];
    h.advance(2000); h.setVisible(rail, false); expect(h.timers.size).toBe(2);
    h.advance(10000); expectIndex(h, rail, 0);
    h.setVisible(rail, true); expect(h.timers.size).toBe(3);
    h.advance(3499); expectIndex(h, rail, 0); h.advance(1); expectIndex(h, rail, 1);
    h.advance(2000); h.setHidden(true); expect(h.timers.size).toBe(0);
    h.advance(10000); expectIndex(h, rail, 1);
    h.setHidden(false); expect(h.timers.size).toBe(3);
    h.advance(3499); expectIndex(h, rail, 1); h.advance(1); expectIndex(h, rail, 2);
  });

  it("respects reduced motion initially and on change and starts a fresh delay only when motion is allowed", () => {
    const h = harness(true, true); const rail = h.rails[0];
    expect(h.timers.size).toBe(0); h.advance(7000); expectIndex(h, rail, 0);
    h.setReduced(false); expect(h.timers.size).toBe(3);
    h.advance(3499); expectIndex(h, rail, 0); h.advance(1); expectIndex(h, rail, 1);
    h.advance(2000); h.setReduced(true); expect(h.timers.size).toBe(0);
    h.advance(7000); expectIndex(h, rail, 1); h.setReduced(false);
    h.advance(3499); expectIndex(h, rail, 1); h.advance(1); expectIndex(h, rail, 2);
  });

  it.each(["pointerdown", "touchstart", "click", "wheel", "focusin", "keydown"])("persistently stops after rail %s until explicit Resume, including visibility and motion transitions", event => {
    const h = harness(); const rail = h.rails[0]; const toggle = rotation(h.controls(rail));
    h.advance(1000); rail.dispatch(event, { key:"ArrowRight" }); h.flush();
    const index = Number(rail.dataset.mobileActive) - 1;
    expect(toggle.getAttribute("aria-label")).toMatch(/resume/i); expect(h.timers.size).toBe(2);
    h.advance(7000); expectIndex(h, rail, index);
    h.setVisible(rail, false); h.setHidden(true); h.setReduced(true); h.advance(7000);
    h.setVisible(rail, true); h.setHidden(false); h.setReduced(false);
    h.advance(7000); expectIndex(h, rail, index); expect(h.timers.size).toBe(2);
    toggle.dispatch("click"); expect(toggle.getAttribute("aria-label")).toMatch(/pause/i);
    h.advance(3499); expectIndex(h, rail, index);
    h.advance(1); expectIndex(h, rail, (index + 1) % rail.children.length);
  });

  it.each(["pointerdown", "focus", "input"])("persistently stops after range %s and does not treat gate changes as Resume", event => {
    const h = harness(); const rail = h.rails[0]; const controls = h.controls(rail); const range = scroller(controls);
    if (event === "input") range.value = String(Number(range.min) + 2);
    range.dispatch(event); if (event === "focus") range.dispatch("focusin"); h.flush();
    const index = Number(rail.dataset.mobileActive) - 1;
    expect(rotation(controls).getAttribute("aria-label")).toMatch(/resume/i);
    h.setVisible(rail, false); h.setHidden(true); h.setReduced(true); h.advance(7000);
    h.setVisible(rail, true); h.setHidden(false); h.setReduced(false); h.advance(7000);
    expectIndex(h, rail, index); expect(h.timers.size).toBe(2);
  });

  it("offers explicit Pause and Resume, never resumes through a closed gate, and preserves the chosen index on resize", () => {
    const h = harness(); const rail = h.rails[0]; const controls = h.controls(rail); const toggle = rotation(controls);
    toggle.dispatch("click"); expect(toggle.getAttribute("aria-label")).toMatch(/resume/i);
    h.advance(7000); expectIndex(h, rail, 0);
    choose(controls, 2); h.flush(); h.globalEvents.dispatch("resize"); h.flush();
    expectIndex(h, rail, 2); h.advance(7000); expectIndex(h, rail, 2);
    h.setVisible(rail, false); h.setHidden(true); h.setReduced(true);
    toggle.dispatch("click"); expect(h.timers.size).toBe(0);
    h.setVisible(rail, true); h.advance(7000); expectIndex(h, rail, 2);
    h.setHidden(false); h.advance(7000); expectIndex(h, rail, 2);
    h.setReduced(false); h.advance(3499); expectIndex(h, rail, 2);
    h.advance(1); expectIndex(h, rail, 0);
  });

  it("preserves a manual stop across desktop unmount and mobile remount until explicit Resume", () => {
    const h = harness(); const rail = h.rails[0];
    rail.dispatch("pointerdown"); h.setMobile(false);
    expect(h.timers.size).toBe(0); expect(h.snapshot()).toEqual(h.before);
    h.setMobile(true); expect(h.timers.size).toBe(2);
    expect(rotation(h.controls(rail)).getAttribute("aria-label")).toMatch(/resume/i);
    h.advance(7000); expectIndex(h, rail, 0);
    rotation(h.controls(rail)).dispatch("click"); h.advance(3499); expectIndex(h, rail, 0);
    h.advance(1); expectIndex(h, rail, 1);
  });

  it("preserves hash navigation to original card descendants and ignores unrelated or malformed hashes", () => {
    const h = harness(); const rail = h.rails[1]; rail.children[5].children[0].id = "original-card-heading";
    h.context.location.hash = "#original-card-heading"; h.globalEvents.dispatch("hashchange"); h.flush();
    expect(rail.scrollCalls.at(-1)).toEqual({ left:1600, behavior:"instant" }); expectIndex(h, rail, 5);
    const calls = rail.scrollCalls.length;
    for (const hash of ["#missing", "#%E0%A4%A"]) { h.context.location.hash = hash; h.globalEvents.dispatch("hashchange"); h.flush(); }
    expect(rail.scrollCalls).toHaveLength(calls);
  });

  it("fully restores attributes and DOM, clears timers, observers and listeners, and safely remounts", () => {
    const h = harness();
    const controls = h.rails.map(rail => h.controls(rail));
    h.rails[0].scrollLeft = 320; h.rails[0].dispatch("scroll"); expect(h.frames.size).toBe(1);
    h.setMobile(false);
    expect(h.frames.size).toBe(0); expect(h.timers.size).toBe(0);
    expect(h.observers.every(observer => observer.disconnected && observer.targets.size === 0)).toBe(true);
    expect(h.snapshot()).toEqual(h.before);
    expect(h.globalEvents.listeners.get("hashchange")?.size).toBe(0);
    expect(h.document.listeners.get("visibilitychange")?.size || 0).toBe(0);
    expect(h.reduced.listeners.get("change")?.size || 0).toBe(0);
    for (const rail of h.rails) {
      expect(rail.scrollLeft).toBe(0);
      for (const handlers of rail.listeners.values()) expect(handlers.size).toBe(0);
    }
    for (const control of controls) for (const element of [control, ...control.querySelectorAll("input,button")]) {
      for (const handlers of element.listeners.values()) expect(handlers.size).toBe(0);
    }
    h.advance(14000); h.globalEvents.dispatch("resize"); expect(h.snapshot()).toEqual(h.before);
    h.setMobile(true);
    expect(h.body.children.filter(element => element.className === "mobile-card-controls")).toHaveLength(3);
    expect(h.timers.size).toBe(3);
    for (const rail of h.rails) expect(rail.listeners.get("scroll")?.size).toBe(1);
    h.advance(3500); for (const rail of h.rails) expectIndex(h, rail, 1);
    h.setMobile(false); expect(h.snapshot()).toEqual(h.before); expect(h.timers.size).toBe(0);
  });

  it("gates every CSS rule and declaration, not just selected selectors, to phone or touch-only short landscape", () => {
    const parsed = postcss.parse(css);
    let rules = 0;
    parsed.walkRules(rule => {
      rules++;
      expect(mobileAncestor(rule), `Ungated rule: ${rule.selector}`).toBe(true);
    });
    parsed.walkDecls(declaration => expect(mobileAncestor(declaration), `Ungated declaration: ${declaration.prop}`).toBe(true));
    expect(rules).toBeGreaterThan(0);
    expect(isMobileOnly(mobileQuery)).toBe(true);
    for (const invalid of ["(max-width:980px)", "(max-width:760px), screen", "(min-width:761px) and (max-width:980px) and (max-height:500px)"]) {
      expect(isMobileOnly(invalid)).toBe(false);
    }
    const ungated = postcss.parse(css + "\n:root { --unexpected-desktop-change: 1; }");
    expect(ungated.nodes.some(node => node.type === "rule" && !mobileAncestor(node))).toBe(true);
  });

  it("uses native horizontal scroll-snap with one prominent range, not browser scrollbars, dots or a translated replacement track", () => {
    expect(css).toMatch(/overflow-x\s*:\s*(auto|scroll)/);
    expect(css).toMatch(/scroll-snap-type\s*:\s*x\s+mandatory/);
    expect(css).toMatch(/scroll-snap-align\s*:\s*(start|center)/);
    for (const selector of ["#problem .scenarios", "#features .peace-stack .peace-coverflow-stage", "#pricing .plans"]) {
      expect(declarations(selector, "overflow-x")).toContain("auto");
      expect(declarations(selector, "scroll-snap-type")).toContain("x mandatory");
      expect(declarations(selector, "scrollbar-width")).toContain("none");
    }
    expect(css).toMatch(/::-webkit-scrollbar/); expect(css).toMatch(/\.mobile-card-scroller/);
    expect(["height", "min-height"].flatMap(property => declarations(".mobile-card-scroller", property)).some(value => parseFloat(value) >= 44)).toBe(true);
    expect(css).not.toMatch(/\.mobile-card-dot\b/);
    expect(script).toContain("scrollTo"); expect(script).not.toMatch(/translate[XYZ3d]*\s*\(/);
  });

  it("adds no library, external request or persistent state while using visibility-gated rotation", () => {
    expect(script).not.toMatch(/\b(?:fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage)\s*[.(]/);
    expect(script).not.toMatch(/\bimport\s|\brequire\s*\(|https?:\/\//);
    expect(script).toContain(mobileQuery);
    expect(script).toMatch(/addEventListener\(['"]change['"]/);
    expect(script).toMatch(/addEventListener\(['"]scroll['"]/);
    expect(script).toMatch(/addEventListener\(['"]click['"]/);
    expect(script).toContain("prefers-reduced-motion");
    expect(script).toContain("IntersectionObserver"); expect(script).toContain("visibilitychange");
  });

  it("preserves all original local V14 assets except the explicitly gated coverflow script", () => {
    const files = execFileSync("git", ["ls-tree", "-r", "--name-only", "e80db742", "--", directory], { cwd: root, encoding: "utf8" }).trim().split("\n");
    expect(files.length).toBeGreaterThan(40);
    for (const name of files.filter(name => name !== directory + "homepage-3.js")) {
      expect(readFileSync(path.join(root, name)), name).toEqual(baseline(name));
    }
  });

  it("retains supplied desktop coverflow and audience timing, not merely equivalent output", () => {
    const coverflow = read(directory + "homepage-3.js");
    for (const timing of ["Math.round(innerHeight*.68)", "Math.round(stride*.25)", "const t=clamp((f-.22)/.56,0,1)", "Math.abs(scrollY-pauseY)<1"]) {
      expect(coverflow).toContain(timing);
    }
    expect(read(directory + "homepage-2.js")).toContain("setInterval(()=>aud(ai+1),3000)");
  });

  it("preserves dependencies, infrastructure, DB, routing, shared chrome and other-page source", () => {
    const protectedFiles = [
      "Dockerfile", "package.json", "pnpm-lock.yaml", "server/db.ts", "server/routers.ts",
      "server/_core/vite.ts", "server/_core/serve-static.ts", "client/src/App.tsx",
      "client/src/components/Navbar.tsx", "client/src/components/Footer.tsx",
      "client/src/components/public-shell/publicShellFragments.generated.ts",
      "client/src/preview/v14ProductionShell.ts", "client/public/mysentry-homepage-v17.html",
      "client/public/newsletter-v14.css", "client/public/mysentry-chatbot.js", "client/public/mysentry-image-recovery.js",
    ];
    for (const name of protectedFiles) expect(readFileSync(path.join(root, name)), name).toEqual(baseline(name));
  });
});
