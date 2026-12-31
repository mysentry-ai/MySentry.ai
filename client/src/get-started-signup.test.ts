import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import GetStartedSection from "./components/GetStartedSection";
import { FREE_TRIAL_SIGNUP_URL } from "../../shared/plan-signup";

vi.mock("wouter", () => ({
  Link: ({ children, ...props }: any) => React.createElement("a", { ...props, "data-spa-router": "true" }, children),
}));
beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => vi.unstubAllGlobals());

describe("closing CTA external signup navigation", () => {
  it("uses a native external anchor instead of attempting cross-origin history.pushState", () => {
    const html = renderToStaticMarkup(React.createElement(GetStartedSection, {
      ctaText: "Start Your 7-Day Free Trial",
      ctaLink: FREE_TRIAL_SIGNUP_URL,
    }));
    expect(html).toContain(`href="${FREE_TRIAL_SIGNUP_URL}"`);
    expect(html).toContain("Start Your 7-Day Free Trial");
    expect(html).not.toContain("data-spa-router");
  });

  it("keeps the existing internal pricing CTA on the SPA router", () => {
    const html = renderToStaticMarkup(React.createElement(GetStartedSection));
    expect(html).toContain('href="/pricing#pricing-plans"');
    expect(html).toContain('data-spa-router="true"');
    expect(html).toContain("Review Plans and Eligibility");
  });
});
