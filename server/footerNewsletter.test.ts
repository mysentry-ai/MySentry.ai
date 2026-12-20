import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import ts from "typescript";
import {
  PUBLIC_FOOTER_HTML,
} from "../client/src/components/public-shell/publicShellMarkup";
import { PUBLIC_FOOTER_HTML as generatedFooter } from "../client/src/components/public-shell/publicShellFragments.generated";

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const standalone = read("client/public/mysentry-homepage-v14.html").match(/<footer\b[\s\S]*?<\/footer>/)![0];
const originalStandalone = execFileSync("git", ["show", "a4ac21f6:client/public/mysentry-homepage-v14.html"], { cwd: root, encoding: "utf8" }).match(/<footer\b[\s\S]*?<\/footer>/)![0];

// Balance nested divs so assertions cover actual row boundaries, not loose text order.
function div(source: string, className: string): string {
  const start = source.indexOf(`<div class="${className}">`);
  if (start < 0) throw new Error(`Missing div: ${className}`);
  let depth = 0;
  for (const match of source.slice(start).matchAll(/<div\b[^>]*>|<\/div>/g)) {
    depth += match[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return source.slice(start, start + match.index! + match[0].length);
  }
  throw new Error(`Unclosed div: ${className}`);
}
const anchors = (source: string) => [...source.matchAll(/<a\b[\s\S]*?<\/a>/g)].map(match => match[0]);
const copy = "Subscribe to our newsletter for the latest safety tips and product updates.";

describe.each([
  { name: "shared React footer", markup: PUBLIC_FOOTER_HTML, original: originalStandalone.replace(/src="assets\//g, 'src="/assets/'), form: "newsletter-form", email: "email", status: "newsletter-status" },
  { name: "standalone V14 root footer", markup: standalone, original: originalStandalone, form: "newsletter-form", email: "email", status: "newsletter-status" },
])("V14 newsletter: $name", ({ markup, original, form, email, status }) => {
  it("places exactly one newsletter beside the original brand, above all four link groups", () => {
    const top = div(markup, "container prod-foot-top");
    const brand = div(markup, "footer-brand");
    const newsletter = div(markup, "footer-column newsletter");
    expect(top).toBe(`<div class="container prod-foot-top">${brand}${newsletter}</div>`);
    expect(newsletter).toContain(`<h3>STAY UPDATED</h3><p>${copy}</p>`);
    expect(markup.match(/<form\b/g)).toHaveLength(1);
    expect(markup.match(/STAY UPDATED/g)).toHaveLength(1);
    const links = div(markup, "container footer-grid");
    expect(links.match(/class="footer-column"/g)).toHaveLength(4);
    expect(links).not.toContain("newsletter");
    expect(markup.indexOf(top)).toBeLessThan(markup.indexOf(links));
  });

  it("preserves every original production link, social, brand and legal/bottom byte", () => {
    expect(anchors(markup)).toEqual(anchors(original));
    expect(div(markup, "footer-brand")).toBe(div(original, "footer-brand"));
    expect(div(markup, "container footer-bottom")).toBe(div(original, "container footer-bottom"));
    expect(div(markup, "container footer-grid")).toBe(
      '<div class="container footer-grid">' +
      [...original.matchAll(/<div class="footer-column">[\s\S]*?<\/div>/g)].map(match => match[0]).join("") +
      "</div>"
    );
  });

  it("retains a single native labeled required email form and an announced status region", () => {
    expect(markup).toContain(`<form id="${form}">`);
    expect(markup).toContain(`<label class="sr-only" for="${email}">Your email address</label>`);
    const field = markup.match(new RegExp(`<input id="${email}"[^>]*>`))![0];
    for (const attribute of ['type="email"', 'name="email"', 'autocomplete="email"', 'inputmode="email"', 'required=""']) expect(field).toContain(attribute);
    expect(markup).toMatch(/<button[^>]*type="submit">Subscribe<\/button>/);
    expect(markup).toMatch(new RegExp(`<p[^>]*id="${status}" role="status"><\\/p>`));
    const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(markup).not.toMatch(/onsubmit=|onclick=|design preview/);
  });
});

describe("shared newsletter presentation and live controller contract", () => {
  it("directly exports the final V14 source footer without a second newsletter layout adaptation", () => {
    expect(PUBLIC_FOOTER_HTML).toBe(generatedFooter);
    expect(PUBLIC_FOOTER_HTML).toBe(standalone.replace(/src="assets\//g, 'src="/assets/'));
  });

  it("uses one footer-scoped stylesheet in both rendering systems, with mobile-safe controls", () => {
    const stylesheet = read("client/public/newsletter-v14.css");
    expect(read("client/src/components/public-shell/publicShell.css")).toContain('@import url("/newsletter-v14.css")');
    expect(read("client/public/mysentry-homepage-v14.html")).toContain('<link rel="stylesheet" href="/newsletter-v14.css"/>');
    expect(stylesheet).toContain("gap: 60px");
    expect(stylesheet).toContain("padding-bottom: 35px");
    expect(stylesheet).toContain("border-bottom: 1px solid #d6e3de");
    expect(stylesheet).toContain("font-size: 16px");
    expect(stylesheet).toContain("min-height: 48px");
    expect(stylesheet).toContain("flex-wrap: wrap");
    expect(stylesheet).toContain("max-width: 760px");
    expect(stylesheet).toContain(":focus-visible");
    expect(stylesheet).not.toMatch(/(?:^|\n)(?:html|body|header|main)\b/);
  });

  it("keeps the existing React tRPC mutation and native validation/pending/error/success handling", () => {
    const footer = read("client/src/components/Footer.tsx");
    for (const code of [
      'shell.querySelector<HTMLFormElement>("#newsletter-form")',
      'shell.querySelector<HTMLInputElement>("#email")',
      'shell.querySelector<HTMLElement>("#newsletter-status")',
      "trpc.newsletter.subscribe.useMutation()", "if (pending || !form.reportValidity()) return",
      'source: "footer"', 'button.textContent = "Subscribing..."', "button.disabled = true",
      "result.alreadySubscribed", "result.reactivated", "error.message", "button.disabled = false",
      'form.removeEventListener("submit", handler)',
    ]) expect(footer).toContain(code);
  });
});

// Execute the actual standalone controller with minimal native-element doubles.
// Every network response is a mock; these tests cannot reach a database or API.
function controller(valid = true) {
  let handler: (event: { preventDefault: () => void }) => Promise<void> = async () => {};
  const form = { reportValidity: vi.fn(() => valid), addEventListener: vi.fn((_type, fn) => { handler = fn; }) };
  const email = { value: "  safe@example.test  " };
  const button = { disabled: false, textContent: "Subscribe" };
  const status = { textContent: "" };
  const fetch = vi.fn();
  Object.assign(form, { querySelector: () => button });
  const document = { querySelector: (selector: string) => ({ "#newsletter-form": form, "#email": email, "#newsletter-status": status }[selector] ?? null) };
  const source = read("client/src/preview/v14ProductionShell.ts").replace(/^import[^\n]*\n/, "");
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
  new Function("document", "fetch", "initializePublicNavigation", js)(document, fetch, vi.fn());
  return { email, button, status, fetch, submit: () => handler({ preventDefault: vi.fn() }) };
}
const response = (result: object, ok = true) => ({ ok, json: async () => ({ result: { data: { json: result } } }) });

describe("standalone newsletter mocked behavior (no real submissions)", () => {
  it("does not request a subscription when native email validation fails", async () => {
    const ui = controller(false);
    await ui.submit();
    expect(ui.fetch).not.toHaveBeenCalled();
    expect(ui.email.value).toBe("  safe@example.test  ");
  });

  it("disables the button while pending and prevents duplicate requests", async () => {
    const ui = controller();
    let resolve!: (value: ReturnType<typeof response>) => void;
    ui.fetch.mockReturnValue(new Promise(done => { resolve = done; }));
    const submitted = ui.submit();
    expect(ui.button.disabled).toBe(true);
    expect(ui.button.textContent).toBe("Subscribing...");
    await ui.submit();
    expect(ui.fetch).toHaveBeenCalledTimes(1);
    expect(ui.fetch.mock.calls[0][0]).toBe("/api/trpc/newsletter.subscribe");
    expect(JSON.parse(ui.fetch.mock.calls[0][1].body)).toEqual({ json: { email: "safe@example.test", source: "footer" } });
    resolve(response({ success: true }));
    await submitted;
    expect(ui.button.disabled).toBe(false);
    expect(ui.button.textContent).toBe("Subscribe");
    expect(ui.email.value).toBe("");
  });

  it.each([
    [{ success: true }, "Thank you for subscribing to our newsletter!"],
    [{ success: true, alreadySubscribed: true }, "You're already subscribed to our newsletter!"],
    [{ success: true, reactivated: true }, "Welcome back! Your subscription has been reactivated."],
  ])("only announces the backend-confirmed success variant %j", async (result, message) => {
    const ui = controller();
    ui.fetch.mockResolvedValue(response(result));
    await ui.submit();
    expect(ui.status.textContent).toBe(message);
    expect(ui.email.value).toBe("");
  });

  it("preserves the entered address and restores the button after a backend error", async () => {
    const ui = controller();
    ui.fetch.mockResolvedValue({ ok: false, json: async () => ({ error: { json: { message: "Please try again later." } } }) });
    await ui.submit();
    expect(ui.status.textContent).toBe("Please try again later.");
    expect(ui.email.value).toBe("  safe@example.test  ");
    expect(ui.button.disabled).toBe(false);
    expect(ui.button.textContent).toBe("Subscribe");
  });

  it("does not fabricate success from an unconfirmed response", async () => {
    const ui = controller();
    ui.fetch.mockResolvedValue(response({}));
    await ui.submit();
    expect(ui.status.textContent).toBe("Failed to subscribe. Please try again.");
    expect(ui.email.value).toBe("  safe@example.test  ");
  });
});
