import { describe, expect, it, vi } from "vitest";
import vm from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import {
  DOWNLOAD_ACTIVITY_MAX_BYTES,
  downloadActivityEventsForPacket,
  downloadActivityPacketSchema,
  normalizeDownloadActivityUtmValue,
} from "../shared/download-activity";
import { buildEarlyDownloadScript, SMART_DOWNLOAD_STORES } from "../shared/smart-app-download";
import DownloadAttribution from "../client/src/pages/admin/DownloadAttribution";

const visitId = "d0879d3b-50f0-4d13-9705-c9f29e1ddcb2";
function browser(search: string, userAgent = "Windows Chrome", missingParser = false) {
  const packets: any[] = [];
  const handlers: Record<string, (...args: any[]) => void> = {};
  const order: string[] = [];
  const replace = vi.fn(() => { order.push("redirect"); });
  const fetch = vi.fn((_url: string, options: RequestInit) => {
    order.push("record"); packets.push(JSON.parse(String(options.body)).json);
    return Promise.resolve({ ok: true });
  });
  class Element {
    dataset: { downloadStore: string };
    constructor(store: string) { this.dataset = { downloadStore: store }; }
    closest() { return this; }
  }
  const window: any = { location: { pathname: "/download", search, replace }, fetch };
  const navigator: any = { userAgent, platform: "", doNotTrack: "0" };
  const document: any = { addEventListener: vi.fn((name, fn) => { handlers[name] = fn; }) };
  Object.defineProperty(document, "cookie", { get() { throw new Error("No cookies"); } });
  for (const property of ["localStorage", "sessionStorage"]) {
    Object.defineProperty(window, property, { get() { throw new Error("No storage"); } });
  }
  Object.defineProperty(window.location, "href", { get() { throw new Error("No full URL"); } });
  Object.defineProperty(document, "referrer", { get() { throw new Error("No referrer"); } });
  const context = vm.createContext({
    window, navigator, document, Element,
    URLSearchParams: missingParser ? undefined : URLSearchParams,
    crypto: { randomUUID: vi.fn().mockReturnValueOnce(visitId).mockReturnValue("f0879d3b-50f0-4d13-9705-c9f29e1ddcb2") },
  });
  const run = () => vm.runInContext(buildEarlyDownloadScript(), context);
  const click = (store = "ring") => handlers.click({
    type: "click", button: 0, defaultPrevented: false, target: new Element(store),
  });
  return { packets, run, click, window, navigator, document, order, replace, fetch };
}

describe("download campaign attribution", () => {
  it.each([
    ["?utm_source=facebook&utm_medium=paid+social&utm_campaign=new_year", { utmSource: "facebook", utmMedium: "paid social", utmCampaign: "new_year" }],
    ["?utm_source=F%C3%A1cebook%20Ads&utm_medium=email&utm_campaign=Family%20%26%20Friends", { utmSource: "Fácebook Ads", utmMedium: "email", utmCampaign: "Family & Friends" }],
    ["?utm_source=a%2Bb&utm_campaign=x%2526y", { utmSource: "a+b", utmCampaign: "x%26y" }],
    ["?utm_source=first&utm_source=second", { utmSource: "first" }],
    ["?utm_source=&utm_source=second", {}],
    ["?utm_source=%20%20&utm_medium=&utm_campaign=%0A", {}],
    ["?utm_campaign=campaign-only", { utmCampaign: "campaign-only" }],
    ["?utm_source=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E", { utmSource: "<img src=x onerror=alert(1)>" }],
    ["?utm_source=%ZZ", { utmSource: "%ZZ" }],
    ["?UTM_SOURCE=ignore&source=ignore&email=private%40example.invalid&token=secret", {}],
  ] as const)("captures only the three decoded allowlisted tags: %s", (search, tags) => {
    const b = browser(search); b.run(); b.click();
    expect(b.packets).toEqual([
      { kind: "arrival", visitId, platform: "other", ...tags },
      { kind: "store_click", visitId, platform: "other", store: "ring", ...tags },
    ]);
  });
  it.each(["iPhone Safari", "Android Mobile Chrome"])("captures tags before the immediate %s redirect and copies them to fallback clicks", ua => {
    const b = browser("?utm_source=partner&utm_medium=qr&utm_campaign=January", ua); b.run(); b.run();
    const platform = ua.startsWith("iPhone") ? "ios" : "android";
    expect(b.order).toEqual(["record", "redirect"]);
    expect(b.replace).toHaveBeenCalledWith(SMART_DOWNLOAD_STORES[platform]);
    b.click(platform);
    for (const packet of b.packets) {
      expect(packet).toMatchObject({ utmSource: "partner", utmMedium: "qr", utmCampaign: "January" });
      for (const event of downloadActivityEventsForPacket(downloadActivityPacketSchema.parse(packet), 10))
        expect(event).toMatchObject({ utmSource: "partner", utmMedium: "qr", utmCampaign: "January" });
    }
  });
  it("keeps attribution immutable through hydration and query changes, then captures a fresh SPA navigation", () => {
    const b = browser("?utm_source=first"); b.run();
    b.window.location.search = "?utm_source=changed"; b.run(); b.click(); b.click();
    expect(b.packets.map(packet => packet.utmSource)).toEqual(["first", "first"]);
    delete b.window.__mysentryDownloadActivity; delete b.window.__mysentrySmartDownload;
    b.run(); b.click();
    expect(b.packets.map(packet => packet.utmSource)).toEqual(["first", "first", "changed", "changed"]);
    expect(b.document.addEventListener).toHaveBeenCalledTimes(2);
    expect(b.packets[2].visitId).not.toBe(visitId);
  });
  it("retains legacy counts and redirect if URL parsing is unavailable", () => {
    const b = browser("?utm_source=first", "iPhone Safari", true);
    b.run(); expect(b.packets).toEqual([{ kind: "arrival", visitId, platform: "ios", autoStore: "ios" }]);
    expect(b.replace).toHaveBeenCalledOnce();
  });
  it.each(["", " ", "\u0000\n\t"])("normalizes empty/control-only tags to null: %j", value => {
    expect(normalizeDownloadActivityUtmValue(value)).toBeNull();
  });
  it.each(["x", "界", "😀", '"', "\\"])("bounds all three %s tags without splitting characters or exceeding the body cap", char => {
    const search = new URLSearchParams({ utm_source: char.repeat(400), utm_medium: char.repeat(400), utm_campaign: char.repeat(400) });
    const b = browser("?" + search); b.run(); b.click();
    for (const packet of b.packets) {
      expect(packet.utmSource).toBe(char.repeat(255));
      expect(packet.utmMedium).toBe(char.repeat(255));
      expect(packet.utmCampaign).toBe(char.repeat(255));
      expect(Buffer.byteLength(JSON.stringify({ json: packet }))).toBeLessThan(DOWNLOAD_ACTIVITY_MAX_BYTES);
      expect(downloadActivityPacketSchema.safeParse(packet).success).toBe(true);
    }
  });
  it("accepts legacy packets as null attribution, including a recovered click-first visit", () => {
    const packet = downloadActivityPacketSchema.parse({ kind: "store_click", visitId, platform: "other", store: "ring" });
    const events = downloadActivityEventsForPacket(packet, 10);
    expect(events.map(event => event.eventType)).toEqual(["visit", "store_click"]);
    expect(events.every(event => event.utmSource === null && event.utmMedium === null && event.utmCampaign === null)).toBe(true);
  });
  it("bounds and normalizes direct API attribution with the same contract as browser values", () => {
    const packet = downloadActivityPacketSchema.parse({ kind: "arrival", visitId, platform: "other", utmSource: "  A\nB  ", utmMedium: null, utmCampaign: "😀".repeat(300) });
    expect(packet).toMatchObject({ utmSource: "AB", utmMedium: null, utmCampaign: "😀".repeat(255) });
  });
  it.each([123, {}, [], true])("rejects non-string campaign values: %j", value => {
    expect(downloadActivityPacketSchema.safeParse({ kind: "arrival", visitId, platform: "other", utmSource: value }).success).toBe(false);
  });
  it("keeps tagged privacy opt-outs from collecting events while the store still opens", () => {
    const b = browser("?utm_source=partner", "iPhone Safari"); b.navigator.globalPrivacyControl = true;
    b.run(); expect(b.fetch).not.toHaveBeenCalled(); expect(b.replace).toHaveBeenCalledOnce();
  });
  it("renders campaign values as escaped text and null labels without label collisions", () => {
    const html = renderToStaticMarkup(createElement(DownloadAttribution, { summary: {
      sources: [], mediums: [], campaigns: [], combinations: [
        { utmSource: "<img src=x onerror=alert(1)>", utmMedium: "(not set)", utmCampaign: null, visits: 1, redirectAttempts: 0, clicks: 1 },
      ],
    }}));
    expect(html).toContain("&lt;img"); expect(html).not.toContain("<img");
    for (const text of ["utm_source", "utm_medium", "utm_campaign", "Opens", "Redirect attempts", "Store clicks", "(not set)"]) expect(html).toContain(text);
    expect(html).not.toContain("dangerouslySetInnerHTML");
  });
  it("has truthful empty/unavailable admin states without adding admin wording to public download copy", () => {
    expect(renderToStaticMarkup(createElement(DownloadAttribution))).toContain("Campaign data is not available yet");
    expect(renderToStaticMarkup(createElement(DownloadAttribution, { summary: { sources: [], mediums: [], campaigns: [], combinations: [] } }))).toContain("No campaign activity was recorded");
    const publicPage = readFileSync("client/src/pages/Download.tsx", "utf8");
    expect(publicPage).not.toMatch(/Campaign breakdown|Private activity report|DownloadAttribution/);
  });
});
