import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import { afterEach, describe, expect, it, vi } from "vitest";
import SEO from "../client/src/components/SEO";
import { ROUTE_META, DEFAULT_OG_IMAGE } from "../shared/seo/route-meta";
import { renderSeoHtml } from "./seo/render-seo-html";

function renderSEO(pathname: string, schema?: Record<string, unknown>) {
  vi.stubGlobal("React", React);
  vi.stubGlobal("window", { location: { pathname } });
  const context: { helmet?: HelmetServerState } = {};
  const body = renderToStaticMarkup(
    createElement(HelmetProvider, { context }, createElement(SEO, { schema })),
  );
  expect(body).toBe("");
  expect(context.helmet).toBeDefined();
  return context.helmet!;
}

function parseSchemas(html: string): Record<string, any>[] {
  return Array.from(
    html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
    match => JSON.parse(match[1]),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("November 30 page-specific metadata and schema", () => {
  it.each([
    ["/families", "Family Safety App | GPS, Crash & Health Alerts"],
    ["/females", "Safety App for Women | Panic Button & Monitoring"],
    ["/seniors", "Personal Safety App for Older Adults and Families"],
  ])("projects the supported %s description without changing its title", (pathname, title) => {
    const helmet = renderSEO(pathname);
    const meta = ROUTE_META[pathname];
    expect(meta.title).toBe(title);
    expect(meta.description.length).toBeGreaterThanOrEqual(150);
    expect(meta.description.length).toBeLessThanOrEqual(160);
    if (pathname === "/families") {
      expect(meta.description).toBe("Bring your family's alert plans, supported devices, and chosen contacts into one MySentry safety service. Review setup, permissions, and connectivity needs.");
    } else {
      expect(meta.description).toContain("monitoring");
    }
    expect(meta.description).not.toMatch(/\b(can|eligible)\b/i);
    expect(meta.description).not.toMatch(/[\u2013\u2014]|keeps women safe|guaranteed|immediately/i);
    const tags = helmet.meta.toString();
    for (const selector of [
      'name="description"',
      'property="og:description"',
      'name="twitter:description"',
    ]) {
      const escapedDescription = meta.description.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      expect(tags).toContain(`${selector} content="${escapedDescription}"`);
    }
    expect(helmet.title.toString()).toContain(`${title.replace(/&/g, "&amp;")} | MySentry`);
    const page = parseSchemas(helmet.script.toString()).find(item => item["@type"] === "WebPage");
    expect(page?.description).toBe(meta.description);
  });

  it("resolves client publisher and about references to the same Organization identity as the server", () => {
    const pathname = "/families";
    const meta = ROUTE_META[pathname];
    const clientSchemas = parseSchemas(renderSEO(pathname).script.toString());
    const serverHtml = renderSeoHtml(
      '<html><head><title>Default</title></head><body><div id="root"></div></body></html>',
      {
        title: `${meta.title} | MySentry`,
        description: meta.description,
        ogType: "website",
        ogImage: DEFAULT_OG_IMAGE,
        canonicalPath: pathname,
        robots: "index,follow",
        found: true,
        routeType: "static",
        heading: meta.title,
        summary: meta.description,
      },
    );
    const serverSchemas = parseSchemas(serverHtml);
    for (const schemas of [clientSchemas, serverSchemas]) {
      const organization = schemas.find(item => item["@type"] === "Organization");
      const website = schemas.find(item => item["@type"] === "WebSite");
      const webpage = schemas.find(item => item["@type"] === "WebPage");
      expect(organization?.["@id"]).toBe("https://mysentry.ai/#organization");
      expect(website?.publisher["@id"]).toBe(organization?.["@id"]);
      expect(webpage?.about["@id"]).toBe(organization?.["@id"]);
      expect(webpage?.isPartOf["@id"]).toBe(website?.["@id"]);
      expect(JSON.stringify(schemas)).not.toMatch(/aggregateRating|ratingValue|reviewCount/);
    }
  });

  it("retains valid existing feature breadcrumbs without inventing application offers or ratings", () => {
    const schemas = parseSchemas(renderSEO("/features/panic-button-app").script.toString());
    const breadcrumb = schemas.find(item => item["@type"] === "BreadcrumbList");
    expect(breadcrumb?.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://mysentry.ai" },
      { "@type": "ListItem", position: 2, name: "Features", item: "https://mysentry.ai/features" },
      { "@type": "ListItem", position: 3, name: "Panic Button App", item: "https://mysentry.ai/features/panic-button-app" },
    ]);
    expect(JSON.stringify(schemas)).not.toMatch(/SoftwareApplication|aggregateRating|ratingValue|offers/);
  });

  it("preserves client schema suppression and robots on the held Oura integration", () => {
    const helmet = renderSEO("/integrations/oura-ring", { "@type": "Thing", name: "Not published" });
    expect(helmet.script.toString()).toBe("");
    expect(helmet.meta.toString()).toContain('name="robots" content="noindex,follow"');
    expect(helmet.link.toString()).toContain('href="https://mysentry.ai/integrations/oura-ring"');
  });
});
