import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PUBLIC_HEADER_HTML, PUBLIC_FOOTER_HTML } from "../client/src/components/public-shell/publicShellMarkup";
import { SMART_GET_HTML } from "./smartGet";

const display = "/brand/mysentry-logo-tagline-display.192c2c528e82.webp";
const original = "/brand/mysentry-logo-tagline.326aee005a17.png";
const icon = "/brand/mysentry-logo-icon.b48d543630d9.png";
const read = (path: string) => readFileSync(path, "utf8");
const home = read("client/public/mysentry-homepage-v14.html");
const css = read("client/public/brand/logo-refresh.20261227.css");

describe("owner-supplied December 27 MySentry logo", () => {
  it.each([PUBLIC_HEADER_HTML, PUBLIC_FOOTER_HTML, SMART_GET_HTML])("uses the new locally packaged logo in every public logo owner", html => {
    expect(html).toContain(`src="${display}"`);
    expect(html).not.toContain("/performance-art/mysentry-logo");
    expect(html).toContain('width="704"');
    expect(html).toContain('height="406"');
  });

  it("retains the exact supplied full-resolution logo derivative", () => {
    const bytes = readFileSync("client/public" + original);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe("326aee005a17841c5d38eb4376daa6a03eef474971395a788e14208f4e916e16");
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  });

  it("ships the content-hashed high-density display image", () => {
    const bytes = readFileSync("client/public" + display);
    expect(bytes.length).toBeLessThan(85_000);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe("192c2c528e829b1dbbe5761965cffd8303a5c60b6f605282eae995c250ecc7f6");
  });

  it("keeps header and footer images proportional without old height caps", () => {
    expect(css).toContain("aspect-ratio: 704 / 406");
    expect(css).toContain("max-height: none");
    expect(css).toContain("--public-shell-header-height: 144px");
    expect(css).toContain("--v14-header-height: 144px");
    expect(home).toContain('/brand/logo-refresh.20261227.css');
    expect(read("client/src/components/public-shell/publicShell.css")).toContain('/brand/logo-refresh.20261227.css');
  });

  it.each([[320, 112, 74], [390, 144, 74], [768, 144, 78], [1440, 144, 93]])(
    "adds only the new logo height delta at %ipx",
    (width, height, previousHeight) => {
      const source = read("client/src/components/Navbar.tsx");
      const measure = source.match(/const measure = \(\) => \{([\s\S]*?)\n    \};/)![1];
      const style = { height: "", setProperty: () => {} };
      new Function("header", "banner", "shell", "window", measure)(
        { getBoundingClientRect: () => ({ height }) },
        { getBoundingClientRect: () => ({ height: 29 }) },
        { style },
        { matchMedia: (query: string) => ({ matches: width <= Number(query.match(/\d+/)![0]) }) },
      );
      expect(style.height).toBe(`${29 + height - previousHeight}px`);
    },
  );

  it("replaces both admin logo owners without changing form fields", () => {
    const login = read("client/src/pages/admin/AdminLogin.tsx");
    const layout = read("client/src/pages/admin/AdminLayout.tsx");
    expect(login.split(`src="${display}"`)).toHaveLength(3);
    expect(layout).toContain(`src="${display}"`);
    expect(login).toContain('htmlFor="username"');
    expect(login).toContain('htmlFor="password"');
  });

  it("keeps client and server organization and article publisher logo URLs aligned", () => {
    expect(read("client/src/components/SEO.tsx")).toContain("https://mysentry.ai" + original);
    expect(read("server/seo/render-seo-html.ts")).toContain("${SITE_ORIGIN}" + original);
    expect(read("client/src/pages/BlogPost.tsx")).toContain("https://mysentry.ai" + original);
  });

  it("uses a small local PNG for browser icons instead of the retired logo", () => {
    for (const html of [home, read("client/index.html")]) {
      expect(html).toContain(`href="${icon}"`);
      expect(html).not.toContain('href="/favicon.svg"');
    }
    expect(readFileSync("client/public" + icon).length).toBeLessThan(8_000);
  });
});
