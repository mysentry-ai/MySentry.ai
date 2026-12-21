import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PUBLIC_HEADER_HTML, PUBLIC_BANNER_HTML, PUBLIC_FOOTER_HTML } from "../client/src/components/public-shell/publicShellMarkup";
import { HOW_IT_WORKS_V14_HTML } from "../shared/how-it-works-v14";
import { SMART_DOWNLOAD_STORES } from "../shared/smart-app-download";

const read = (p: string) => readFileSync(p, "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const ring = "https://ring.com/appstore/mysentry?q=mysen";

describe("sitewide active-homepage shell and CTA ownership", () => {
  it.each([
    [PUBLIC_HEADER_HTML, /<header class="site-header"[\s\S]*?<\/header>/],
    [PUBLIC_BANNER_HTML, /<div class="topbar"[\s\S]*?<\/div>/],
    [PUBLIC_FOOTER_HTML, /<footer class="site-footer"[\s\S]*?<\/footer>/],
  ] as const)("shares the exact final homepage fragment", (fragment, pattern) => {
    expect(fragment).toBe(home.match(pattern)?.[0].replace(/src="assets\//g, 'src="/assets/'));
  });

  it("uses the static homepage banner, not the retired marquee", () => {
    expect(PUBLIC_BANNER_HTML).toContain("Already a Ring user?");
    expect(PUBLIC_BANNER_HTML).toContain(`href="${ring}"`);
    expect(PUBLIC_BANNER_HTML).not.toContain("ring-marquee");
    expect(read("client/src/components/Navbar.tsx")).toContain('querySelector<HTMLElement>(".topbar")');
    expect(read("client/src/components/public-shell/publicShellMarkup.ts")).not.toContain("withV14NewsletterLayout(");
  });

  it("keeps shared footer selectors aligned with the canonical native form", () => {
    const controller = read("client/src/components/Footer.tsx");
    for (const id of ["newsletter-form", "email", "newsletter-status"]) {
      expect(PUBLIC_FOOTER_HTML).toContain(`id="${id}"`);
      expect(controller).toContain(`"#${id}"`);
    }
    expect(controller).toContain("trpc.newsletter.subscribe.useMutation()");
    expect(controller).toContain("pending || !form.reportValidity()");
  });

  it("keeps Older Adults linked to the new campaign and pricing to its existing anchor", () => {
    expect(PUBLIC_HEADER_HTML).toMatch(/href="\/seniors"[^>]*>\s*<span class="nav-label">Older Adults<\/span>/);
    expect(PUBLIC_HEADER_HTML).toContain('href="/pricing"');
    expect(read("client/src/pages/Pricing.tsx")).toContain('id="pricing-plans"');
    expect(read("client/src/pages/use-cases/FamilySafetyApp.tsx")).toContain('../Families');
  });

  it("directs store-labelled homepage and How It Works links to the Ring listing", () => {
    expect(home).not.toContain('href="https://mysentry.ai/integrations/ring"');
    expect(HOW_IT_WORKS_V14_HTML).toContain(`class="inline-link" href="${ring}"`);
    expect(HOW_IT_WORKS_V14_HTML).not.toContain('href="https://ring.com/appstore/mysentry"');
    // The information-page navigation remains an information-page destination.
    expect(PUBLIC_HEADER_HTML).toContain('href="/integrations/ring"');
  });

  it("preserves the five approved people-first audience destinations", () => {
    const router = home.match(/<nav aria-label="Who are you protecting today\?"[\s\S]*?<\/nav>/)?.[0];
    for (const href of ["/seniors", "/families", "/females", "/nurses", "/integrations/ring"]) {
      expect(router).toContain(`href="${href}"`);
    }
  });

  it("uses direct app listings while leaving smart-download detection and tracking in place", () => {
    expect(SMART_DOWNLOAD_STORES.android).toBe("https://play.google.com/store/apps/details?id=com.eagleeye.mysentry");
    expect(SMART_DOWNLOAD_STORES.ring).toBe(ring);
    expect(read("shared/smart-app-download.ts")).toContain("buildDownloadActivityBrowserFunctions");
    expect(read("shared/smart-app-download.ts")).toContain("maxTouchPoints");
  });
});
