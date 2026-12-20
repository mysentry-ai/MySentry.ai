import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import path from "node:path";
import contract from "./fixtures/v14HomepageContract.json";
import { v14MockupDefaults, renderV14EditorPreview } from "./v14HomepageEditorPreview";
import { v14MockupKeys } from "../client/src/preview/V14HomepageMockups";
import { renderPublicShell } from "../scripts/generate-public-shell.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = (name: string) => readFileSync(path.join(root, name), "utf8");
const hash = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const home = read("client/public/mysentry-homepage-v14.html");
const assets = "client/public/homepage-v14.20261203/";
const block = (source: string, tag: string) => source.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?</${tag}>`))![0];

describe("Owner-approved V14 staging integration", () => {
  it("preserves every approved main-document byte apart from local asset prefix", () => {
    expect(hash(block(home, "main"))).toBe(contract.mainSha256);
  });
  it("preserves the exact live production navbar and footer outside newsletter", () => {
    expect(hash(block(home, "header"))).toBe(contract.headerSha256);
    // Undo only the owner-approved top-row relocation; retain the historical
    // fixture so unrelated brand/social/link/legal changes still fail this guard.
    const footer = block(home, "footer")
      .replace(/<div class="footer-column newsletter">[\s\S]*?<\/div>/, "")
      .replace('<div class="container prod-foot-top">', '<div class="container footer-grid">')
      .replace('</div><div class="container footer-grid">', "")
      .replace('</div><div class="container footer-bottom">', '[NEWSLETTER]</div><div class="container footer-bottom">');
    expect(hash(footer)).toBe(contract.footerWithoutNewsletterSha256);
  });
  it("keeps the prior v17 and all other-page shell fragments byte-identical", () => {
    expect(hash(read("client/public/mysentry-homepage-v17.html"))).toBe(contract.originalHomepageSha256);
    expect(hash(read("client/src/components/public-shell/publicShellFragments.generated.ts"))).toBe(contract.sharedShellSha256);
    expect(renderPublicShell(read("client/public/mysentry-homepage-v17.html"))).toBe(read("client/src/components/public-shell/publicShellFragments.generated.ts"));
  });
  it("delivers V14 only at the actual root without changing SPA handlers or metadata resolution", () => {
    for (const name of ["server/_core/vite.ts", "server/_core/serve-static.ts"]) expect(read(name)).toContain('mysentry-homepage-v14.html');
    for (const name of ["client/src/App.tsx", "server/routers.ts", "server/db.ts", "Dockerfile", "client/src/components/Navbar.tsx", "client/src/components/Footer.tsx"]) {
      const baseline = execFileSync("git", ["show", `d2c9215b:${name}`], { cwd: root });
      expect(hash(readFileSync(path.join(root, name)))).toBe(hash(baseline));
    }
  });
  it("contains only the separately approved title/comment punctuation changes", () => {
    expect(home).toContain("<title>MySentry | Never Face an Emergency Alone.</title>");
    expect(home).not.toContain("—");
    expect(read(assets + "homepage.css")).not.toContain("—");
    expect(home).toContain('name="facebook-domain-verification" content="zybf8i6ichc8jxbdnecqe9szzc017j"');
    expect(home).toContain('rel="canonical" href="https://mysentry.ai/"');
  });
  it("preserves all supplied optimized media bytes, not Base64 or generated replacements", () => {
    for (const [name, sha] of Object.entries(contract.assetSha256)) expect(hash(readFileSync(path.join(root, assets, name)))).toBe(sha);
    expect(home).not.toMatch(/data:(image|video)\//);
  });
  it("has complete local responsive asset references, eager hero and on-demand temporary video", () => {
    const references = Array.from(home.matchAll(/(?:src|href|poster)="(\/homepage-v14\.20261203\/[^\"]+)"/g)).map(m => m[1]);
    for (const name of references) expect(existsSync(path.join(root, "client/public", name.split("?")[0]))).toBe(true);
    expect(home.match(/srcset="/g)?.length).toBeGreaterThanOrEqual(13);
    expect(home).toContain('fetchpriority="high"');
    expect(home).toContain('preload="none"');
    expect(home).toContain('aria-label="Temporary MySentry product preview"');
    expect(home).not.toContain("autoplay");
  });
  it("preserves ordered deferred animation scripts and supplied motion timing", () => {
    const scripts = ["homepage-1.js", "homepage-2.js", "homepage-3.js"];
    const positions = scripts.map(name => home.indexOf(name));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    for (const name of scripts) expect(home).toContain(`defer=""${name === "homepage-3.js" ? ' id="feature-coverflow-v7-script"' : ""} src="/homepage-v14.20261203/${name}${name === "homepage-3.js" ? "?v=mobile-cards-20261203" : ""}"`);
    expect(read(assets + "homepage-2.js")).toContain("setInterval(()=>aud(ai+1),3000)");
    expect(read(assets + "homepage-3.js")).toContain("const t=clamp((f-.22)/.56,0,1)");
    expect(read(assets + "homepage-3.js")).toContain("document.querySelector('#siteHeader')");
  });
  it("removes prototype newsletter success and preserves the existing subscription API", () => {
    expect(read(assets + "homepage-2.js")).not.toContain("design preview");
    const source = read("client/src/preview/v14ProductionShell.ts");
    expect(source).toContain('fetch("/api/trpc/newsletter.subscribe"');
    expect(source).toContain('source: "footer"');
    expect(source).toContain("!result?.success");
    expect(source).toContain("if (pending || !news.reportValidity()) return");
  });
  it("preserves V14 annual and Ring display logic without modifying the Pricing page", () => {
    const script = read(assets + "homepage-1.js");
    expect(script).toContain("year?'$12':'$15'");
    expect(script).toContain("year?'$24':'$30'");
    expect(script).toContain("$144 billed annually");
    expect(script).toContain("$288 billed annually");
    expect(home).toContain("Ring Individual · Starting at $4.99/month");
  });
  it("identifies thirteen unique original V14 native editor targets", () => {
    const defaults = v14MockupDefaults(home);
    expect(Object.keys(defaults).sort()).toEqual([...v14MockupKeys].sort());
    expect(new Set(Object.values(defaults).map(i => i.src)).size).toBe(13);
    expect(() => v14MockupDefaults(home.replace(String(defaults.hero.src), "/missing.webp"))).toThrow("thirteen");
  });
  it("projects editor locations without inheriting v17 geometry or changing production bytes", () => {
    const defaults = v14MockupDefaults(home);
    const elements = Object.fromEntries(v14MockupKeys.map((key, i) => [key, { props: { ...defaults[key], "data-loc": `client/src/preview/V14HomepageMockups.tsx:${i + 10}:11`, style: {} } }])) as Parameters<typeof renderV14EditorPreview>[1];
    const preview = renderV14EditorPreview(home, elements);
    expect(preview.match(/data-homepage-edit-key="/g)).toHaveLength(13);
    expect(preview).not.toContain("-267px");
    expect(home).not.toContain("data-homepage-edit-key");
    elements.hero.props.style = { width: 510 };
    expect(renderV14EditorPreview(home, elements)).toContain("width:510px !important");
    elements.hero.props["data-loc"] = "unverified";
    expect(() => renderV14EditorPreview(home, elements)).toThrow("native editor location");
  });
});
