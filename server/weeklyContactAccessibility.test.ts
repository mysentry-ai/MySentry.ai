import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Exercise the real Contact markup with deterministic validation states in the
// existing Node test environment. Browser checks cover real input and blur.
const hooks = vi.hoisted(() => ({ values: [] as unknown[], cursor: 0 }));
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => {
      const index = hooks.cursor++;
      if (!(index in hooks.values)) hooks.values[index] = initial;
      return [hooks.values[index], vi.fn()];
    },
    useEffect: () => undefined,
  };
});
vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/HeroSection", () => ({ default: () => null }));
import Contact from "../client/src/pages/Contact";

const fields = ["name", "email", "subject", "message"] as const;
const errors = {
  name: "Name must be at least 2 characters long",
  email: "Please enter a valid email address",
  subject: "Subject must be at least 5 characters long",
  message: "Message must be at least 10 characters long",
};
const empty = Object.fromEntries(fields.map((field) => [field, ""]));
function render(touched: boolean, invalid: boolean) {
  hooks.cursor = 0;
  hooks.values = [empty, invalid ? errors : empty, Object.fromEntries(fields.map((field) => [field, touched])), !invalid];
  return renderToStaticMarkup(React.createElement(Contact));
}
beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => vi.unstubAllGlobals());

describe("weekly Contact validation accessibility", () => {
  for (const field of fields) {
    it(`associates the visible ${field} error with its existing field`, () => {
      const html = render(true, true);
      const control = html.match(new RegExp(`<(?:input|textarea)[^>]*id="${field}"[^>]*>`))?.[0];
      expect(control).toContain('aria-invalid="true"');
      expect(control).toContain(`aria-describedby="contact-${field}-error"`);
      expect(html.match(new RegExp(`id="contact-${field}-error"`, "g"))).toHaveLength(1);
      expect(html).toContain(errors[field]);
      expect(html).toContain(`for="${field}"`);
    });
  }
  it("does not expose hidden errors before the field has been touched", () => {
    const html = render(false, true);
    expect(html).not.toContain('aria-invalid="true"');
    expect(html).not.toContain("aria-describedby=");
    expect(html).not.toContain('id="contact-');
    expect(html).not.toContain(errors.name);
  });
  it("removes error associations for corrected fields", () => {
    const html = render(true, false);
    expect(html).not.toContain('aria-invalid="true"');
    expect(html).not.toContain("aria-describedby=");
    expect(html).not.toContain('id="contact-');
    expect(html).not.toContain("disabled=");
  });
  it("preserves the existing form destination, validation lock and field names", () => {
    const html = render(true, true);
    const form = html.match(/<form[^>]*>/)?.[0];
    expect(form).toContain('action="mailto:support@MySentry.ai"');
    expect(form).toContain('method="post"');
    expect(form).toContain('encType="text/plain"');
    expect(html).toContain('type="submit" disabled=""');
    for (const field of fields) expect(html).toContain(`name="${field}"`);
    expect(html).toContain("Send Message");
  });
});
