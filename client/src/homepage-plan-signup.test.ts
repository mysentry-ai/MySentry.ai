import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const trialSignupUrl = "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003";
const html = readFileSync(
  new URL("../public/mysentry-homepage-v14.html", import.meta.url),
  "utf8",
);
const script = readFileSync(
  new URL("../public/homepage-plan-signup.20261231.js", import.meta.url),
  "utf8",
);
const legacyScript = readFileSync(
  new URL("../public/homepage-v14.20261203/homepage-1.20261222.326e8a0c89fe.js", import.meta.url),
  "utf8",
);
const destinations = {
  individual: {
    monthly: "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440001",
    yearly: "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440002",
  },
  family: {
    monthly: "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440003",
    yearly: "https://dashboard.mysentry.ai/website-auth/create-account?plan=550e8400-e29b-41d4-a716-446655440004",
  },
};
type Cycle = "monthly" | "yearly";

function attributes(tag: string): Record<string, string> {
  return Object.fromEntries(
    [...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]),
  );
}

function anchors(markup: string) {
  return [...markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((match) => ({
    attrs: attributes(match[1]),
    label: match[2],
  }));
}

const pricingHtml = html.match(/<section\b[^>]*id="pricing"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
const pricingAnchors = anchors(pricingHtml);
const paidAnchors = pricingAnchors.filter((anchor) => "data-plan-signup" in anchor.attrs);

class ElementStub {
  readonly listeners: Record<string, Array<() => void>> = {};
  onclick: (() => void) | null = null;
  textContent = "";
  className = "";
  hidden = false;
  readonly classList = { add() {}, toggle() {} };
  readonly style = {};

  constructor(readonly attrs: Record<string, string> = {}) {}

  getAttribute(name: string) {
    return this.attrs[name] ?? null;
  }

  setAttribute(name: string, value: unknown) {
    this.attrs[name] = String(value);
  }

  addEventListener(type: string, listener: () => void) {
    (this.listeners[type] ??= []).push(listener);
  }

  click() {
    this.onclick?.();
    this.listeners.click?.forEach((listener) => listener());
  }

  getBoundingClientRect() {
    return { top: 1000 };
  }

  close() {}
}

function fixture(options: {
  homepage?: boolean;
  pricing?: boolean;
  missingControl?: Cycle;
  noPaidLinks?: boolean;
  initialCycle?: Cycle;
} = {}) {
  const monthly = new ElementStub({ "aria-pressed": options.initialCycle === "yearly" ? "false" : "true" });
  const yearly = new ElementStub({ "aria-pressed": options.initialCycle === "yearly" ? "true" : "false" });
  const links = paidAnchors.map((anchor) => new ElementStub({ ...anchor.attrs }));
  const trials = anchors(html).filter((anchor) => anchor.label.trim() === "Start Your 7-Day Free Trial")
    .map((anchor) => new ElementStub({ ...anchor.attrs }));
  const ring = new ElementStub({ ...pricingAnchors.find((anchor) => anchor.attrs.href?.startsWith("https://ring.com/"))?.attrs });
  const smartInstall = new ElementStub({ href: "/get" });
  // Even a marked anchor outside #pricing must not be modified.
  const outside = new ElementStub({
    "data-plan-signup": "individual",
    "data-monthly-url": destinations.individual.monthly,
    "data-yearly-url": destinations.individual.yearly,
    href: "/get",
  });
  const controls = { monthly, yearly };
  const pricing = {
    querySelector(selector: string) {
      const cycle = selector.slice(1) as Cycle;
      return options.missingControl === cycle ? null : controls[cycle] ?? null;
    },
    querySelectorAll(selector: string) {
      expect(selector).toBe("a[data-plan-signup]");
      return options.noPaidLinks ? [] : links;
    },
  };
  const nodes: Record<string, ElementStub> = { "#monthly": monthly, "#yearly": yearly };
  const document = {
    documentElement: { classList: { add() {} }, scrollHeight: 2000 },
    querySelector(selector: string) {
      if (selector === "#home #pricing") {
        return options.homepage === false || options.pricing === false ? null : pricing;
      }
      if (selector === ".progress") return null;
      return nodes[selector] ??= new ElementStub();
    },
    querySelectorAll(selector: string) {
      if (selector === ".trial") return [];
      if (selector === ".reveal") return [];
      throw new Error(`Unexpected document-wide selection: ${selector}`);
    },
  };
  const context = {
    document,
    window: { addEventListener() {} },
    IntersectionObserver: class { observe() {} unobserve() {} },
    innerHeight: 800,
    scrollY: 0,
  };
  return {
    monthly, yearly, links, trials, ring, smartInstall, outside, nodes,
    run() { runInNewContext(script, context); },
    runLegacy() { runInNewContext(legacyScript, context); },
  };
}

function expectCycle(links: ElementStub[], cycle: Cycle) {
  expect(links).toHaveLength(2);
  for (const link of links) {
    const plan = link.getAttribute("data-plan-signup") as keyof typeof destinations;
    expect(link.getAttribute("href")).toBe(destinations[plan][cycle]);
    expect(link.getAttribute("data-billing-cycle")).toBe(cycle);
  }
}

describe("homepage paid plan signup HTML", () => {
  it("marks exactly Individual and Family with the four original destinations and monthly fallback", () => {
    expect(paidAnchors).toHaveLength(2);
    expect(anchors(html).filter((anchor) => "data-plan-signup" in anchor.attrs)).toHaveLength(2);
    expect(paidAnchors.map((anchor) => anchor.attrs["data-plan-signup"])).toEqual(["individual", "family"]);
    for (const anchor of paidAnchors) {
      const plan = anchor.attrs["data-plan-signup"] as keyof typeof destinations;
      expect(anchor.attrs["data-monthly-url"]).toBe(destinations[plan].monthly);
      expect(anchor.attrs["data-yearly-url"]).toBe(destinations[plan].yearly);
      expect(anchor.attrs.href).toBe(destinations[plan].monthly);
      expect(anchor.attrs.target).toBe("_blank");
      expect(anchor.attrs.rel).toBe("noopener noreferrer");
      expect(anchor.label).toBe("Choose this plan");
      expect(anchor.attrs.class.split(/\s+/)).not.toContain("trial-link");
      expect(anchor.attrs.class.split(/\s+/)).not.toContain("trial");
    }
  });

  it("loads a single deferred classic signup script in the head", () => {
    const head = html.slice(0, html.indexOf("</head>"));
    const tags = [...html.matchAll(/<script\b([^>]*)><\/script>/g)]
      .filter((match) => attributes(match[1]).src === "/homepage-plan-signup.20261231.js");
    expect(tags).toHaveLength(1);
    expect(head).toContain(tags[0][0]);
    expect(tags[0][1]).toMatch(/\bdefer(?:\s|=|$)/);
    expect(attributes(tags[0][1]).type).toBeUndefined();
  });

  it("keeps the hidden billing controls, direct global trial links and separate Ring offer", () => {
    expect(pricingHtml).toContain('class="switch" hidden="" style="display:none"');
    expect(pricingHtml).toContain('aria-pressed="true" id="monthly"');
    expect(pricingHtml).toContain('aria-pressed="false" id="yearly"');
    expect(html).toContain(`<a class="header-cta" href="${trialSignupUrl}">Start Your 7-Day Free Trial</a>`);
    expect(html).toContain(`<a class="btn trial-link" href="${trialSignupUrl}">Start Your 7-Day Free Trial</a>`);
    expect(pricingAnchors.find((anchor) => anchor.label === "Explore Ring offer ↗")?.attrs).toEqual({
      class: "btn outline", href: "https://ring.com/appstore/mysentry?q=mysen",
    });
    expect(pricingAnchors.some((anchor) => anchor.attrs.href === "/get")).toBe(false);
  });
});

describe("homepage paid plan signup controller (classic-script VM)", () => {
  it("initializes both plans to monthly without any button click", () => {
    const page = fixture();
    page.links.forEach((link) => link.setAttribute("href", "stale"));
    page.run();
    expectCycle(page.links, "monthly");
  });

  it("initializes both plans to yearly when yearly is already selected", () => {
    const page = fixture({ initialCycle: "yearly" });
    page.run();
    expectCycle(page.links, "yearly");
  });

  it("handles repeated yearly/monthly selections for both plans", () => {
    const page = fixture();
    page.run();
    for (const cycle of ["yearly", "yearly", "monthly", "monthly", "yearly", "monthly"] as const) {
      page[cycle].click();
      expectCycle(page.links, cycle);
    }
  });

  it("coexists with the actual later homepage-1 onclick price toggles", () => {
    const page = fixture();
    page.run();
    page.runLegacy();
    const monthlyHandler = page.monthly.onclick;
    const yearlyHandler = page.yearly.onclick;
    expect(typeof monthlyHandler).toBe("function");
    expect(typeof yearlyHandler).toBe("function");
    page.yearly.click();
    expectCycle(page.links, "yearly");
    expect(page.nodes["#iprice"].textContent).toBe("$120");
    expect(page.nodes["#fprice"].textContent).toBe("$240");
    expect(page.yearly.getAttribute("aria-pressed")).toBe("true");
    page.monthly.click();
    expectCycle(page.links, "monthly");
    expect(page.nodes["#iprice"].textContent).toBe("$10");
    expect(page.nodes["#fprice"].textContent).toBe("$20");
    expect(page.monthly.getAttribute("aria-pressed")).toBe("true");
    expect(page.monthly.onclick).toBe(monthlyHandler);
    expect(page.yearly.onclick).toBe(yearlyHandler);
    expect(page.links.every((link) => link.onclick === null)).toBe(true);
  });

  it("does not alter direct trial links, Ring, unrelated /get links, outside markers, target or rel", () => {
    const page = fixture();
    const unrelated = [...page.trials, page.ring, page.smartInstall, page.outside];
    expect(page.trials.length).toBeGreaterThan(0);
    for (const link of page.trials) expect(link.getAttribute("href")).toBe(trialSignupUrl);
    const original = unrelated.map((link) => ({ ...link.attrs }));
    page.run();
    page.yearly.click();
    page.monthly.click();
    expect(unrelated.map((link) => link.attrs)).toEqual(original);
    for (const link of page.links) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });

  it.each([{ homepage: false }, { pricing: false }])("does nothing on other pages or without homepage pricing: %j", (options) => {
    const page = fixture(options);
    const original = page.links.map((link) => ({ ...link.attrs }));
    expect(() => page.run()).not.toThrow();
    expect(page.links.map((link) => link.attrs)).toEqual(original);
    expect(page.monthly.listeners.click).toBeUndefined();
    expect(page.yearly.listeners.click).toBeUndefined();
  });

  it.each(["monthly", "yearly"] as const)("does nothing safely if the %s control is absent", (missingControl) => {
    const page = fixture({ missingControl });
    expect(() => page.run()).not.toThrow();
    expect(page.monthly.listeners.click).toBeUndefined();
    expect(page.yearly.listeners.click).toBeUndefined();
  });

  it("does nothing safely when there are no marked paid links", () => {
    const page = fixture({ noPaidLinks: true });
    expect(() => page.run()).not.toThrow();
    expect(page.monthly.listeners.click).toBeUndefined();
    expect(page.yearly.listeners.click).toBeUndefined();
  });
});
