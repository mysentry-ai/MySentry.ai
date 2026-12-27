import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import express from "express";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { readFileSync } from "node:fs";
import { isNoindexPath } from "../shared/seo/indexability";

vi.mock("./publicBlogResolver", () => ({
  listPublicBlogs: vi.fn(async () => ({ posts: [] })),
}));
import { listPublicBlogs } from "./publicBlogResolver";
import { registerSitemapRoutes } from "./sitemaps";

const noindexCampaigns = ["/nurses", "/seniors", "/families", "/use-cases/family-safety-app"];
const source = readFileSync("server/sitemaps.ts", "utf8");
const staticList = source.match(/const STATIC_PAGES = \[([\s\S]*?)\];/)![1];
const staticPaths = [...staticList.matchAll(/url: "([^"]+)"/g)].map(match => match[1]);
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

describe("static sitemap uses existing noindex governance", () => {
  let server: Server;
  let base: string;
  beforeAll(async () => {
    const app = express();
    registerSitemapRoutes(app);
    server = await new Promise<Server>(resolve => {
      const running = app.listen(0, "127.0.0.1", () => resolve(running));
    });
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });

  it.each(noindexCampaigns)("excludes existing noindex campaign %s", async path => {
    expect(isNoindexPath(path)).toBe(true);
    expect(locs(await (await fetch(base + "/sitemap_pages.xml")).text())).not.toContain("https://mysentry.ai" + path);
  });

  it("retains every other existing static entry in its original order", async () => {
    const response = await fetch(base + "/sitemap_pages.xml");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/xml");
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600");
    expect(locs(await response.text())).toEqual(staticPaths.filter(path => !isNoindexPath(path)).map(path => "https://mysentry.ai" + path));
  });

  it("retains the health feature and indexable nurse subpages without adding install links", async () => {
    const urls = locs(await (await fetch(base + "/sitemap_pages.xml")).text());
    for (const path of ["/", "/pricing", "/features/family-gps", "/features/health-monitoring", "/nurses/home-health"])
      expect(urls).toContain("https://mysentry.ai" + path);
    for (const path of ["/get", "/download", "/integrations/oura-ring"])
      expect(urls).not.toContain("https://mysentry.ai" + path);
  });

  it("does not allow query parameters to change sitemap eligibility", async () => {
    const plain = await (await fetch(base + "/sitemap_pages.xml")).text();
    expect(await (await fetch(base + "/sitemap_pages.xml?utm_source=facebook&index=all")).text()).toBe(plain);
  });

  it("keeps the two sitemap-index destinations unchanged", async () => {
    expect(locs(await (await fetch(base + "/sitemap.xml")).text())).toEqual([
      "https://mysentry.ai/sitemap_pages.xml", "https://mysentry.ai/sitemap_blog.xml",
    ]);
  });

  it("keeps HEAD responses body-free", async () => {
    const response = await fetch(base + "/sitemap_pages.xml", { method: "HEAD" });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
  });

  it("preserves the public blog resolver call contract without database access", async () => {
    vi.mocked(listPublicBlogs).mockClear();
    const response = await fetch(base + "/sitemap_blog.xml");
    expect(response.status).toBe(200);
    expect(locs(await response.text())).toEqual([]);
    expect(listPublicBlogs).toHaveBeenCalledWith({ limit: 1_000 });
  });
});
