import { afterAll, beforeAll, describe, expect, it } from "vitest";
import express from "express";
import { type Server } from "node:http";
import { type AddressInfo } from "node:net";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import {
  GET_STORES, GET_APPLE_PROVIDER_TOKEN, GET_APPLE_CAMPAIGN_MAX_LENGTH,
  smartGetDetectDevice, smartGetSanitizeCampaign, smartGetStoreUrls, buildSmartGetScript,
} from "../shared/smart-get";
import { SMART_GET_HTML, registerSmartGetRoutes } from "./smartGet";

describe("the isolated /get smart install link", () => {
  it.each([
    [{ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }, "ios"],
    [{ userAgent: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)" }, "ios"],
    [{ userAgent: "iPod touch" }, "ios"],
    [{ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)", platform: "MacIntel", maxTouchPoints: 5 }, "ios"],
    [{ userAgent: "Mozilla/5.0 (Linux; Android 15; Pixel 9)" }, "android"],
    [{ userAgent: "Mozilla/5.0", userAgentData: { platform: "Android" } }, "android"],
    [{ userAgent: "Mozilla/5.0 (Windows NT 10.0)", maxTouchPoints: 10 }, "other"],
    [{ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)", platform: "MacIntel", maxTouchPoints: 0 }, "other"],
    [{ userAgent: "Mozilla/5.0 (X11; Linux x86_64)" }, "other"],
    [{ userAgent: "" }, "other"],
  ] as const)("detects %j as %s", (device, expected) => expect(smartGetDetectDevice(device)).toBe(expected));

  it("maps source and campaign to Apple's ct without inventing pt", () => {
    const url = new URL(smartGetStoreUrls("?utm_source=facebook&utm_medium=social&utm_campaign=nurse_groups").ios);
    expect(url.origin + url.pathname).toBe(GET_STORES.ios);
    expect(url.searchParams.get("ct")).toBe("facebook-nurse_groups");
    expect(url.searchParams.has("pt")).toBe(false);
    expect(url.searchParams.has("utm_medium")).toBe(false);
    expect(GET_APPLE_PROVIDER_TOKEN).toBeNull();
  });

  it.each([
    ["?utm_source=facebook", "facebook"],
    ["?utm_campaign=nurse_groups", "nurse_groups"],
    ["?utm_source=F%C3%A1cebook%20Ads&utm_campaign=Nurse%20Groups%20%26%20Friends", "facebook-ads-nurse-groups-frie"],
    ["?utm_source=%20%20&utm_campaign=%3C%3E", null],
    ["?utm_medium=social", null],
    ["", null],
  ])("handles missing/unsafe campaign components in %s", (search, expected) => {
    expect(new URL(smartGetStoreUrls(search).ios).searchParams.get("ct")).toBe(expected);
  });

  it("keeps ct sanitized and within both Apple and owner length limits", () => {
    const token = smartGetSanitizeCampaign("<script>" + "A".repeat(100) + "</script>");
    expect(token).toMatch(/^[a-z0-9._-]+$/);
    expect(token.length).toBeLessThanOrEqual(GET_APPLE_CAMPAIGN_MAX_LENGTH);
    expect(token.length).toBeLessThanOrEqual(40);
    expect(GET_APPLE_CAMPAIGN_MAX_LENGTH).toBe(30);
  });

  it("ignores incoming pt, arbitrary referrer and destination parameters", () => {
    const urls = smartGetStoreUrls("?pt=999&redirect=https://evil.invalid&referrer=bad&utm_source=facebook");
    expect(new URL(urls.ios).searchParams.has("pt")).toBe(false);
    expect(new URL(urls.android).searchParams.get("referrer")).toBe("utm_source=facebook");
    expect(urls.ios).not.toContain("evil.invalid");
  });

  it("only accepts a supplied numeric provider identifier", () => {
    expect(new URL(smartGetStoreUrls("", "123456").ios).searchParams.get("pt")).toBe("123456");
    expect(new URL(smartGetStoreUrls("", "bad&pt=other").ios).searchParams.has("pt")).toBe(false);
  });

  it("encodes all three Play UTMs in a round-trippable referrer", () => {
    const urls = smartGetStoreUrls("?utm_source=facebook&utm_medium=paid%20social&utm_campaign=nurse_groups%26friends&extra=ignore");
    const url = new URL(urls.android);
    expect(url.origin + url.pathname).toBe("https://play.google.com/store/apps/details");
    expect(url.searchParams.get("id")).toBe("com.eagleeye.mysentry");
    const referrer = new URLSearchParams(url.searchParams.get("referrer")!);
    expect([...referrer]).toEqual([["utm_source", "facebook"], ["utm_medium", "paid social"], ["utm_campaign", "nurse_groups&friends"]]);
    expect(urls.android).toContain("referrer=utm_source%3Dfacebook%26utm_medium%3Dpaid%2Bsocial");
    expect(referrer.has("extra")).toBe(false);
  });

  it("does not invent tracking values when UTMs are absent", () => {
    expect(smartGetStoreUrls("")).toEqual(GET_STORES);
    expect(new URL(smartGetStoreUrls("?utm_campaign=").android).searchParams.get("referrer")).toBe("utm_campaign=");
  });

  function runScript(ua: string, search = "?utm_source=facebook&utm_campaign=nurse_groups", pathname = "/get", blocked = false, prerendering = false) {
    const anchors: Record<string, { href: string }> = { "get-app-store": { href: GET_STORES.ios }, "get-google-play": { href: GET_STORES.android } };
    const redirects: string[] = [];
    let activate: (() => void) | undefined;
    const document = { prerendering, getElementById: (id: string) => anchors[id], addEventListener: (_name: string, fn: () => void) => { activate = fn; } };
    const window: { __mysentryGetAttempted?: boolean } = {};
    const location = { pathname, search, replace: (url: string) => { redirects.push(url); if (blocked) throw new Error("blocked"); } };
    const context = vm.createContext({ URL, URLSearchParams, navigator: { userAgent: ua }, document, window, location });
    vm.runInContext(buildSmartGetScript(), context);
    return { anchors, redirects, context, activate, document };
  }

  it.each([["iPhone", "ios"], ["Android", "android"]] as const)("executes the emitted %s redirect", (ua, platform) => {
    const r = runScript(ua);
    expect(r.redirects).toEqual([smartGetStoreUrls("?utm_source=facebook&utm_campaign=nurse_groups")[platform]]);
    vm.runInContext(buildSmartGetScript(), r.context);
    expect(r.redirects).toHaveLength(1);
  });
  it("keeps desktop on the fallback and translates both manual store buttons", () => {
    const r = runScript("Windows NT 10.0");
    expect(r.redirects).toEqual([]);
    expect(r.anchors["get-app-store"].href).toContain("ct=facebook-nurse_groups");
    expect(r.anchors["get-google-play"].href).toContain("referrer=");
  });
  it("never redirects another route", () => expect(runScript("iPhone", "", "/download").redirects).toEqual([]));
  it("leaves usable store buttons when automatic navigation is blocked", () => {
    const r = runScript("Android", "", "/get", true);
    expect(r.redirects).toEqual([GET_STORES.android]);
    expect(r.anchors["get-app-store"].href).toBe(GET_STORES.ios);
  });
  it("waits for prerender activation before redirecting", () => {
    const r = runScript("iPhone", "", "/get", false, true);
    expect(r.redirects).toEqual([]);
    r.activate!();
    expect(r.redirects).toEqual([GET_STORES.ios]);
  });

  it("ships accessible branding, both stores and pricing without Ring, telemetry or em dashes", () => {
    expect(SMART_GET_HTML).toContain('data-smart-get');
    expect(SMART_GET_HTML).toContain('href="https://mysentry.ai/pricing"');
    expect(SMART_GET_HTML).toContain('id="get-app-store"');
    expect(SMART_GET_HTML).toContain('id="get-google-play"');
    expect(SMART_GET_HTML).toContain('mysentry-logo-tagline');
    expect(SMART_GET_HTML).toContain('name="robots" content="noindex, follow"');
    expect(SMART_GET_HTML).not.toMatch(/ring\.com|Ring Appstore|\u2014|\u2013|sendBeacon|\/api\/|localStorage|fetch\(/);
  });

  it("preserves Dockerfile, absent dockerignore and historical Ring wording", () => {
    expect(existsSync(".dockerignore")).toBe(false);
    expect(createHash("sha256").update(readFileSync("Dockerfile")).digest("hex")).toBe("6b3f5e6288367846f8c214f1b60f656809f4570a4d4d01681ffaa64a4a27a0c4");
    expect(createHash("sha256").update(readFileSync("shared/seo/exact-ring-press-release.ts")).digest("hex")).toBe("4a044ac1ad7ec24eccdf68b6ff83fb321c5528a85872905da77f04ce3e4ce099");
  });
});

describe("/get endpoint", () => {
  let server: Server;
  let base: string;
  beforeAll(async () => {
    const app = express();
    registerSmartGetRoutes(app);
    app.get("/unchanged", (_req, res) => res.send("untouched"));
    server = await new Promise<Server>(resolve => { const s = app.listen(0, "127.0.0.1", () => resolve(s)); });
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); });
  it.each(["/get", "/get/", "/get?utm_source=facebook&utm_campaign=nurse_groups"])("serves initial branded fallback and device logic at %s", async path => {
    const response = await fetch(base + path);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, follow");
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(await response.text()).toBe(SMART_GET_HTML);
  });
  it("keeps other endpoints unchanged", async () => expect(await (await fetch(base + "/unchanged")).text()).toBe("untouched"));
  it("supports HEAD without a response body", async () => {
    const response = await fetch(base + "/get", { method: "HEAD" });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
  });
});
