import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A deterministic hook harness keeps this actual-component test in the existing
// Node environment. No browser, network, account action, or database is used.
const hooks = vi.hoisted(() => ({ values: [] as unknown[], cursor: 0 }));
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => {
      const index = hooks.cursor++;
      if (!(index in hooks.values)) {
        hooks.values[index] = typeof initial === "function" ? initial() : initial;
      }
      return [hooks.values[index], (next: unknown) => {
        hooks.values[index] = typeof next === "function" ? next(hooks.values[index]) : next;
      }];
    },
    useMemo: (factory: () => unknown) => factory(),
    useCallback: (callback: unknown) => callback,
    useEffect: () => undefined,
    useRef: () => ({ current: null }),
  };
});
vi.mock("@/components/Layout", () => ({ default: ({ children }: any) => children }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/EmployerDemoModal", () => ({ default: () => null }));
vi.mock("@/components/ui/dialog", () => ({ Dialog: () => null, DialogContent: () => null }));
vi.mock("@/lib/trpc", () => ({ trpc: { demo: { request: { useMutation: () => ({ mutate: vi.fn() }) } } } }));
vi.mock("@/lib/metaPixel", () => ({ trackLeadEvent: vi.fn() }));

import Pricing from "../client/src/pages/Pricing";

type Element = React.ReactElement<any>;
function text(node: React.ReactNode): string {
  if (Array.isArray(node)) return node.map(text).join("");
  if (React.isValidElement(node)) return text((node as Element).props.children);
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}
function elements(node: React.ReactNode): Element[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!React.isValidElement(node)) return [];
  const element = node as Element;
  return [element, ...elements(element.props.children)];
}
function configurator() {
  hooks.cursor = 0;
  return elements(Pricing());
}
function billingControls() {
  const step = configurator().find((element) => element.props.title === "Select Billing Duration");
  expect(step).toBeDefined();
  const group = step!.props.children as Element;
  // Resolve the real private SelectCard components, not a copied fixture.
  const controls = React.Children.toArray(group.props.children).map((child) => {
    const element = child as Element;
    return (element.type as (props: any) => Element)(element.props);
  });
  return { step: step!, group, controls };
}
function render() {
  hooks.cursor = 0;
  return renderToStaticMarkup(React.createElement(Pricing));
}

beforeEach(() => {
  hooks.values = [];
  hooks.cursor = 0;
  // The repository's Vitest transform uses classic JSX for existing TSX files.
  vi.stubGlobal("React", React);
});
afterEach(() => vi.unstubAllGlobals());

describe("weekly Pricing billing accessibility", () => {
  it("groups both billing controls under their existing visible heading", () => {
    const { step, group, controls } = billingControls();
    expect(group.props.role).toBe("group");
    expect(group.props["aria-labelledby"]).toBe("pricing-billing-duration-title");
    const block = (step.type as (props: any) => Element)(step.props);
    const heading = elements(block).find((element) => element.type === "h2");
    expect(heading?.props.id).toBe(group.props["aria-labelledby"]);
    expect(text(heading)).toBe("3Select Billing Duration");
    expect(controls).toHaveLength(2);
    expect(controls.map((control) => control.props.role)).toEqual(["button", "button"]);
    expect(controls.map((control) => control.props.tabIndex)).toEqual([0, 0]);
    expect(controls.map((control) => control.props["aria-pressed"])).toEqual([true, false]);
    const html = render();
    expect(html).toContain('role="group" aria-labelledby="pricing-billing-duration-title"');
    expect(html.match(/id="pricing-billing-duration-title"/g)).toHaveLength(1);
  });

  it("retains the same billing heading association when enterprise step numbering changes", () => {
    hooks.values[0] = "b2b";
    const { step, group } = billingControls();
    const block = (step.type as (props: any) => Element)(step.props);
    const heading = elements(block).find((element) => element.type === "h2");
    expect(text(heading)).toBe("4Select Billing Duration");
    expect(heading?.props.id).toBe(group.props["aria-labelledby"]);
    const html = render();
    expect(html).toContain('role="group" aria-labelledby="pricing-billing-duration-title"');
    expect(html.match(/id="pricing-billing-duration-title"/g)).toHaveLength(1);
    expect(html).toContain("Number of Employees");
  });

  it("keeps the existing Enter and Space billing selection and pressed states", () => {
    const enter = { key: "Enter", preventDefault: vi.fn() };
    billingControls().controls[1].props.onKeyDown(enter);
    expect(enter.preventDefault).toHaveBeenCalledOnce();
    expect(billingControls().controls.map((control) => control.props["aria-pressed"])).toEqual([false, true]);
    expect(render()).toContain("$144.00");
    expect(render()).toContain("Billed annually ($12.00/mo)");

    const space = { key: " ", preventDefault: vi.fn() };
    billingControls().controls[0].props.onKeyDown(space);
    expect(space.preventDefault).toHaveBeenCalledOnce();
    expect(billingControls().controls.map((control) => control.props["aria-pressed"])).toEqual([true, false]);
    expect(render()).toContain("$15.00");
    expect(render()).toContain("Billed monthly");
  });

  it("does not intercept unrelated keys or change existing pointer selection", () => {
    const arrow = { key: "ArrowRight", preventDefault: vi.fn() };
    billingControls().controls[1].props.onKeyDown(arrow);
    expect(arrow.preventDefault).not.toHaveBeenCalled();
    expect(billingControls().controls.map((control) => control.props["aria-pressed"])).toEqual([true, false]);
    billingControls().controls[1].props.onClick();
    expect(billingControls().controls.map((control) => control.props["aria-pressed"])).toEqual([false, true]);
    billingControls().controls[0].props.onClick();
    expect(billingControls().controls.map((control) => control.props["aria-pressed"])).toEqual([true, false]);
  });

  it("preserves billing copy, classes, badge and the noninteractive fixed plan", () => {
    const { group, controls } = billingControls();
    expect(group.props.className).toBe("grid grid-cols-1 sm:grid-cols-2 gap-4");
    expect(text(controls[0])).toBe("MonthlyPay as you go, cancel anytime.");
    expect(text(controls[1])).toBe("Save 20%YearlySave more with annual billing.");
    const plan = configurator().find((element) => element.props.title === "Select your plan")!;
    const card = React.Children.toArray(plan.props.children.props.children)[0] as Element;
    const fixedPlan = (card.type as (props: any) => Element)(card.props);
    expect(fixedPlan.props.role).toBeUndefined();
    expect(fixedPlan.props.tabIndex).toBeUndefined();
    expect(fixedPlan.props["aria-pressed"]).toBeUndefined();
    expect(fixedPlan.props.onKeyDown).toBeUndefined();
    expect(render()).toContain("Review Plans and Eligibility");
    expect(render()).toContain("MySentry is not a substitute for calling 911 or local emergency services and is not a medical device.");
  });
});
