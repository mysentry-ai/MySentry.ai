import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({
  mode: "b2c",
  coverage: "individual",
  billing: "monthly",
  mutate: vi.fn(),
}));

// Exercise the actual Pricing component with its real calculation and JSX.
// Only the initial selector state and external service/layout boundaries are isolated.
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => actual.useState(
      initial === "b2c" ? fixture.mode :
      initial === "individual" ? fixture.coverage :
      initial === "monthly" ? fixture.billing : initial
    ),
  };
});
vi.mock("@/components/Layout", () => ({
  default: ({ children }: any) => createElement("main", null, children),
}));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/EmployerDemoModal", () => ({ default: () => null }));
vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ open, children }: any) => open ? children : null,
  DialogContent: ({ children }: any) => children,
}));
vi.mock("@/lib/trpc", () => ({
  trpc: { demo: { request: { useMutation: () => ({ mutate: fixture.mutate }) } } },
}));
vi.mock("@/lib/metaPixel", () => ({ trackLeadEvent: vi.fn() }));

beforeEach(() => {
  vi.stubGlobal("React", React);
  fixture.mode = "b2c";
  fixture.coverage = "individual";
  fixture.billing = "monthly";
  vi.clearAllMocks();
});
afterEach(() => vi.unstubAllGlobals());

async function renderPricing() {
  const { default: Pricing } = await import("../client/src/pages/Pricing");
  return renderToStaticMarkup(createElement(Pricing));
}
function publicText(html: string) {
  return html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}

describe("November 30 trust-owned pricing copy", () => {
  it("distinguishes covered family members from alert contacts without changing either displayed limit", async () => {
    fixture.coverage = "family";
    const text = publicText(await renderPricing());
    expect(text).toContain("Up to 5 family members, separate from alert contacts.");
    expect(text).toContain("5 Emergency Contacts for Alerts");
    expect(text).not.toContain("6 family members");
    expect(text).not.toContain("unlimited contacts");
  });

  it("keeps approved feature categories and places conditional alert review and boundaries in existing slots", async () => {
    const html = await renderPricing();
    const text = publicText(html);
    for (const feature of ["Panic Alarm (Voice, Button, Watch)", "Supported-Device Fall Detection", "Supported-Device Crash Detection", "Supported Wellness Signals", "24/7 Professional Monitoring When Included in Your Plan and Enabled", "Alert-Based Family Connectivity"]) {
      expect(text).toContain(feature);
    }
    expect(text).toContain("MySentry brings supported alerts, wellness signals, trusted contacts, and permitted incident context into one service for personal and family safety.");
    expect(text).toContain("Service depends on your plan, supported device, setup, permissions, connectivity, region, and third-party services.");
    expect(text).toContain("Escalation to 911 follows verification and the applicable response process.");
    expect(text).toContain("Delivery, escalation, dispatch, and arrival are not guaranteed.");
    expect(text).toContain("not a medical device. In an emergency, call 911 or local emergency services directly");
    expect(html).toMatch(/<h1[^>]*>Plans for personal, family, and employee safety\.<\/h1>/);
    expect(text).toContain("Review Plans and Eligibility");
    expect(fixture.mutate).not.toHaveBeenCalled();
  });

  it.each([
    ["b2c", "individual", "monthly", "$15.00", "Billed monthly"],
    ["b2c", "family", "monthly", "$30.00", "Billed monthly"],
    ["b2c", "individual", "yearly", "$144.00", "Billed annually ($12.00/mo)"],
    ["b2c", "family", "yearly", "$288.00", "Billed annually ($24.00/mo)"],
    ["b2b", "individual", "monthly", "$30.00", "Billed monthly"],
    ["b2b", "family", "monthly", "$60.00", "Billed monthly"],
    ["b2b", "individual", "yearly", "$288.00", "Billed annually ($24.00/mo)"],
    ["b2b", "family", "yearly", "$576.00", "Billed annually ($48.00/mo)"],
  ])("preserves existing %s %s %s displayed arithmetic, not verified checkout charges", async (mode, coverage, billing, price, cycle) => {
    Object.assign(fixture, { mode, coverage, billing });
    const text = publicText(await renderPricing());
    expect(text).toContain(price);
    expect(text).toContain(cycle);
    expect(text).not.toMatch(/\$10(?:\.00)?\b|\$20(?:\.00)?\b|December 31, 2026|first 12 paid months|no credit card|card required/i);
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(fixture.mutate).not.toHaveBeenCalled();
  });
});
