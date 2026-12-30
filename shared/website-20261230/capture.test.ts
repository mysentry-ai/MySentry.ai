import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  agingChecklistCaptureHtml,
  footerNewsletterCaptureHtml,
  replaceFooterNewsletterHtml,
  handleApprovedCaptureSubmit,
  CAPTURE_COPY,
} from "./capture";
import { appRouter } from "../../server/routers";
import { createNewsletterSubscription } from "../../server/db";
import { notifyOwner } from "../../server/_core/notification";
import type { TrpcContext } from "../../server/_core/context";
import ChecklistCapture from "../../client/src/components/ChecklistCapture";
import Footer from "../../client/src/components/Footer";

vi.mock("../../server/db", async importOriginal => ({
  ...await importOriginal<typeof import("../../server/db")>(),
  createNewsletterSubscription: vi.fn(),
}));
vi.mock("../../server/_core/notification", () => ({ notifyOwner: vi.fn() }));

const staticSource = readFileSync(new URL("../../client/public/approved-capture.20261230.js", import.meta.url), "utf8");
const footerSource = readFileSync(new URL("../../client/src/components/public-shell/publicShellFragments.generated.ts", import.meta.url), "utf8");
const generatedFooter = JSON.parse(footerSource.match(/export const PUBLIC_FOOTER_HTML = ("[\s\S]*?");/)![1]) as string;
const wrapped = (extra = {}) => ({ success: true, saved: true, mode: "save-only", emailSent: false, ...extra });
const response = (data = wrapped()) => ({ ok: true, json: async () => ({ result: { data: { json: data } } }) });

class TestForm {
  marked = true;
  valid = true;
  dataset = { captureSource: "guide:aging-in-place" };
  email = { value: "  subscriber@example.com  " };
  button = { disabled: false, textContent: CAPTURE_COPY.button as string, removeAttribute: vi.fn() };
  status = { textContent: "", dataset: {} as Record<string, string>, removeAttribute: vi.fn() };
  setAttribute = vi.fn();
  removeAttribute = vi.fn();
  matches(selector: string) { return this.marked && selector === "form[data-approved-capture]"; }
  reportValidity() { return this.valid; }
  querySelector(selector: string) {
    return selector.startsWith("input") ? this.email : selector.startsWith("button") ? this.button : this.status;
  }
}
function eventFor(form: TestForm) {
  const event = { target: form, defaultPrevented: false, preventDefault: vi.fn() };
  event.preventDefault.mockImplementation(() => { event.defaultPrevented = true; });
  return event;
}
function staticHarness(fetchMock: ReturnType<typeof vi.fn>, readyState = "complete") {
  const listeners = new Map<string, Function>();
  const addEventListener = vi.fn((name: string, callback: Function) => { listeners.set(name, callback); });
  const window: Record<string, any> = {};
  const document = { readyState, addEventListener, querySelectorAll: () => [], documentElement: {} };
  const context = { window, document, HTMLFormElement: TestForm, fetch: fetchMock, AbortController, setTimeout, clearTimeout, WeakSet };
  runInNewContext(staticSource, context);
  return { listeners, addEventListener, context, window };
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("approved capture exact markup", () => {
  it("retains every supplied checklist sentence and button word-for-word", () => {
    const html = agingChecklistCaptureHtml("home-checklist", "homepage");
    for (const phrase of [CAPTURE_COPY.heading, CAPTURE_COPY.line, CAPTURE_COPY.button, CAPTURE_COPY.smallPrint]) expect(html).toContain(phrase);
    expect(html).toContain('data-approved-capture="checklist"');
    expect(html.indexOf(CAPTURE_COPY.notice)).toBeLessThan(html.indexOf("<form"));
    expect(html.indexOf(CAPTURE_COPY.planned)).toBeLessThan(html.indexOf(CAPTURE_COPY.line));
    expect(html).toContain('href="/privacy"');
    expect(html).toContain("data-capture-uninitialized disabled");
    expect(html).not.toContain("newsletter-form");
    expect(html).not.toMatch(/\u2014/);
  });
  it("retains the footer offering while prominently explaining it is inactive", () => {
    const html = footerNewsletterCaptureHtml("footer-checklist");
    for (const phrase of [CAPTURE_COPY.footerHeading, CAPTURE_COPY.footerLine, CAPTURE_COPY.footerButton, CAPTURE_COPY.notice]) expect(html).toContain(phrase);
    expect(html.indexOf(CAPTURE_COPY.notice)).toBeLessThan(html.indexOf("<form"));
    expect(html).not.toContain('id="newsletter-form"');
  });
  it("keeps unique IDs, related-guide context and safely escaped attributes", () => {
    const html = agingChecklistCaptureHtml("checklist-a", 'guide:"<unsafe>', 'Home <safety> & contacts');
    expect(html).toContain('data-capture-source="guide:&quot;&lt;unsafe&gt;"');
    expect(html).toContain("Home &lt;safety&gt; &amp; contacts");
    const ids = [...(html + agingChecklistCaptureHtml("checklist-b", "seniors")).matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(() => agingChecklistCaptureHtml("", "home")).toThrow("unique capture id");
  });
  it("changes only the existing newsletter column and supports already adapted nested markup", () => {
    const oldColumn = '<div class="footer-column newsletter"><h3>Original offer</h3></div>';
    const fixture = `<footer><div class="footer-column">Retained links</div>${oldColumn}<div>Retained copyright</div></footer>`;
    const first = replaceFooterNewsletterHtml(fixture, "first-footer");
    expect(first).toBe(fixture.replace(oldColumn, footerNewsletterCaptureHtml("first-footer")));
    expect(replaceFooterNewsletterHtml(first, "next-footer")).toBe(fixture.replace(oldColumn, footerNewsletterCaptureHtml("next-footer")));
    const adapted = replaceFooterNewsletterHtml(generatedFooter, "regenerated-footer");
    expect(adapted.match(/data-approved-capture="footer"/g)).toHaveLength(1);
    expect(adapted).toContain('href="/partners"');
    expect(adapted).toContain('href="/privacy"');
  });
});

describe("React capture server rendering", () => {
  beforeEach(() => vi.stubGlobal("React", React));
  it("gives separate checklist instances unique generated IDs", () => {
    const html = renderToStaticMarkup(React.createElement(React.Fragment, null,
      React.createElement(ChecklistCapture, { source: "seniors" }),
      React.createElement(ChecklistCapture, { source: "families" }),
    ));
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(html).toContain(CAPTURE_COPY.line);
    expect(html).toContain(CAPTURE_COPY.notice);
  });
  it("renders the approved footer offer and preserves original legal and partner links", () => {
    const html = renderToStaticMarkup(React.createElement(Footer));
    expect(html).toContain(CAPTURE_COPY.footerHeading);
    expect(html).toContain(CAPTURE_COPY.footerButton);
    expect(html).toContain('data-approved-capture="footer"');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('href="/partners"');
    expect(html).not.toContain('id="newsletter-form"');
  });
});

describe.each(["shared React handler", "static delegated handler"])("%s", handlerKind => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let submit: (event: ReturnType<typeof eventFor>) => Promise<void>;
  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(response());
    vi.stubGlobal("HTMLFormElement", TestForm);
    vi.stubGlobal("fetch", fetchMock);
    if (handlerKind.startsWith("shared")) submit = event => handleApprovedCaptureSubmit(event as unknown as Event);
    else submit = staticHarness(fetchMock).listeners.get("submit") as typeof submit;
  });
  it("posts the verified non-batched SuperJSON tRPC shape and reports only a confirmed save", async () => {
    const form = new TestForm();
    await submit(eventFor(form));
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/trpc/newsletter.subscribe");
    expect(JSON.parse(options.body)).toEqual({ json: { email: "subscriber@example.com", source: "guide:aging-in-place" } });
    expect(options).toMatchObject({ method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" } });
    expect(form.status.textContent).toBe(CAPTURE_COPY.success);
    expect(form.email.value).toBe("");
    expect(form.button).toMatchObject({ disabled: false, textContent: CAPTURE_COPY.button });
    expect(form.removeAttribute).toHaveBeenCalledWith("aria-busy");
  });
  it.each([{ alreadySubscribed: true }, { reactivated: true }])("honestly reports duplicate and reactivation saves: %j", async extra => {
    fetchMock.mockResolvedValue(response(wrapped(extra)));
    const form = new TestForm();
    await submit(eventFor(form));
    expect(form.status.textContent).toBe(CAPTURE_COPY.success);
  });
  it("preserves the original footer label after a network failure and leaves the address available to retry", async () => {
    fetchMock.mockRejectedValue(new Error("Network offline"));
    const form = new TestForm();
    form.button.textContent = CAPTURE_COPY.footerButton;
    await submit(eventFor(form));
    expect(form.status.textContent).toBe(CAPTURE_COPY.unconfirmedError);
    expect(form.button).toMatchObject({ disabled: false, textContent: CAPTURE_COPY.footerButton });
    expect(form.email.value).toContain("subscriber@example.com");
  });
  it("reports database failure without exposing internal error details", async () => {
    fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: { json: { message: CAPTURE_COPY.saveError } } }) });
    const form = new TestForm();
    await submit(eventFor(form));
    expect(form.status.textContent).toBe(CAPTURE_COPY.saveError);
    expect(form.email.value).toContain("subscriber@example.com");
    expect(form.button.disabled).toBe(false);
  });
  it("treats a proxy or unexpected server error as unconfirmed and does not echo it", async () => {
    fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: { json: { message: "SQL credential details" } } }) });
    const form = new TestForm();
    await submit(eventFor(form));
    expect(form.status.textContent).toBe(CAPTURE_COPY.unconfirmedError);
    expect(form.email.value).toContain("subscriber@example.com");
  });
  it("rejects fake success and old ambiguous success responses", async () => {
    fetchMock.mockResolvedValue(response({ success: true } as ReturnType<typeof wrapped>));
    const form = new TestForm();
    await submit(eventFor(form));
    expect(form.status.textContent).toBe(CAPTURE_COPY.unconfirmedError);
    expect(form.email.value).toContain("subscriber@example.com");
  });
  it("ignores the original newsletter handler and events already handled locally", async () => {
    const oldForm = new TestForm();
    oldForm.marked = false;
    const oldEvent = eventFor(oldForm);
    await submit(oldEvent);
    const alreadyHandled = eventFor(new TestForm());
    alreadyHandled.defaultPrevented = true;
    await submit(alreadyHandled);
    expect(oldEvent.preventDefault).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("does not submit an invalid address or submit twice while pending", async () => {
    const invalid = new TestForm();
    invalid.valid = false;
    await submit(eventFor(invalid));
    expect(fetchMock).not.toHaveBeenCalled();
    let resolve!: (value: unknown) => void;
    fetchMock.mockReturnValue(new Promise(done => { resolve = done; }));
    const form = new TestForm();
    const pending = submit(eventFor(form));
    await submit(eventFor(form));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(form.button.disabled).toBe(true);
    resolve(response());
    await pending;
    expect(form.button.disabled).toBe(false);
  });
});

describe("static script lifecycle", () => {
  it("initializes on DOMContentLoaded and installs delegation only once", () => {
    const harness = staticHarness(vi.fn(), "loading");
    expect(harness.listeners.has("DOMContentLoaded")).toBe(true);
    runInNewContext(staticSource, harness.context);
    expect(harness.addEventListener.mock.calls.filter(([name]) => name === "submit")).toHaveLength(1);
  });
  it("supports a form introduced after script initialization", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response());
    const harness = staticHarness(fetchMock);
    await harness.listeners.get("submit")!(eventFor(new TestForm()));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("newsletter.subscribe persistence boundary", () => {
  const create = vi.mocked(createNewsletterSubscription);
  const caller = () => appRouter.createCaller({ user: null, req: { headers: {}, protocol: "https" }, res: {} } as TrpcContext);
  beforeEach(() => { create.mockReset(); vi.mocked(notifyOwner).mockClear(); });
  it.each([{ id: 91 }, { id: 91, alreadySubscribed: true }, { id: 91, reactivated: true }])("saves using existing logic without sending or owner notification: %j", async saved => {
    create.mockResolvedValue(saved);
    const result = await caller().newsletter.subscribe({ email: " subscriber@example.com ", source: "footer" });
    expect(create).toHaveBeenCalledWith({ email: "subscriber@example.com", source: "footer" });
    expect(result).toMatchObject({ success: true, saved: true, mode: "save-only", emailSent: false, deliveryActive: false, id: 91, message: CAPTURE_COPY.success });
    expect(result.alreadySubscribed).toBe("alreadySubscribed" in saved);
    expect(result.reactivated).toBe("reactivated" in saved);
    expect(notifyOwner).not.toHaveBeenCalled();
  });
  it("throws a real service failure when the database is unavailable", async () => {
    create.mockRejectedValue(new Error("Database not available"));
    await expect(caller().newsletter.subscribe({ email: "subscriber@example.com" })).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE", message: CAPTURE_COPY.saveError });
    expect(notifyOwner).not.toHaveBeenCalled();
  });
  it("does not report success for a fabricated unavailable-database sentinel", async () => {
    create.mockResolvedValue({ id: 0 });
    await expect(caller().newsletter.subscribe({ email: "subscriber@example.com" })).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });
  it("validates email and database column bounds before persistence", async () => {
    await expect(caller().newsletter.subscribe({ email: "not-an-email" })).rejects.toThrow();
    await expect(caller().newsletter.subscribe({ email: "subscriber@example.com", source: "x".repeat(101) })).rejects.toThrow();
    expect(create).not.toHaveBeenCalled();
  });
});
