import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import postcss from "postcss";

const root = path.resolve(import.meta.dirname, "..");
const read = (name: string) => readFileSync(path.join(root, name), "utf8");
const previous = (name: string) => execFileSync("git", ["show", `a4ac21f6:${name}`], { cwd: root, encoding: "utf8" });
const directory = "client/public/homepage-v14.20261203/";
const integration = read(directory + "integration.css");
const marker = "/* Phone layout only: the approved desktop composition remains authoritative. */";
const phone = integration.slice(integration.indexOf(marker));
const mobileQuery = "(max-width:760px), (min-width:761px) and (max-width:980px) and (max-height:500px) and (hover:none) and (pointer:coarse)";
const originalCoverflowSha256 = "5bd8618e36e684a5a5da55e6d7cc9b16425595c198fc9b9e8c955703f98d37af";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

// Reverse exactly the three authorized changes, never strip arbitrary mobile
// code or normalize whitespace: every other original animation byte is locked.
function reverseMobileCoverflowGate(source: string) {
  const edits = [
    [` const mobileCards=matchMedia('${mobileQuery}');\n`, ""],
    ["active=!mobileCards.matches&&!reduced.matches&&available>=H+46;", "active=!reduced.matches&&available>=H+46;"],
    ["mobileCards.addEventListener('change',layout);", ""],
  ];
  for (const [added, original] of edits) {
    if (source.split(added).length !== 2) throw new Error("Expected exactly one approved mobile coverflow edit");
    source = source.replace(added, original);
  }
  return source;
}

describe("Owner-requested V14 phone layout with locked desktop", () => {
  it("retains the prior integration adapter without changing any baseline rule", () => {
    expect(integration.startsWith(previous(directory + "integration.css"))).toBe(true);
    expect(integration).toContain(marker);
  });
  it("confines every added layout declaration to max-width 760px or narrower", () => {
    const parsed = postcss.parse(phone);
    expect(parsed.nodes.filter(node => node.type !== "comment").length).toBeGreaterThan(0);
    for (const node of parsed.nodes) {
      if (node.type === "comment") continue;
      expect(node.type).toBe("atrule");
      if (node.type !== "atrule") continue;
      expect(node.name).toBe("media");
      if (/max-width:\s*980px/.test(node.params)) {
        for (const gate of ["min-width:761px", "max-height:500px", "hover:none", "pointer:coarse"]) expect(node.params).toContain(gate);
      } else expect(node.params).toMatch(/max-width:\s*(760|360)px/);
    }
  });
  it("does not rewrite the approved main document, copy, artwork or section order", () => {
    const block = (value: string) => value.match(/<main\b[\s\S]*?<\/main>/)![0];
    expect(block(read("client/public/mysentry-homepage-v14.html"))).toBe(block(previous("client/public/mysentry-homepage-v14.html")));
  });
  it("keeps supplied desktop styles and scripts byte-identical except the exact mobile coverflow gate", () => {
    for (const name of ["homepage.css", "homepage-1.js", "homepage-2.js", "production-shell.js"]) {
      expect(read(directory + name)).toBe(previous(directory + name));
    }
    const baseline = previous(directory + "homepage-3.js");
    expect(hash(baseline)).toBe(originalCoverflowSha256);
    expect(reverseMobileCoverflowGate(read(directory + "homepage-3.js"))).toBe(baseline);
  });
  it("does not let the mobile gate allowance conceal an unknown animation change", () => {
    const source = read(directory + "homepage-3.js");
    const changedTiming = source.replace("Math.round(innerHeight*.68)", "Math.round(innerHeight*.69)");
    expect(changedTiming).not.toBe(source);
    expect(hash(reverseMobileCoverflowGate(changedTiming))).not.toBe(originalCoverflowSha256);
    expect(reverseMobileCoverflowGate(source + "\n// Unknown change\n")).not.toBe(previous(directory + "homepage-3.js"));
    expect(() => reverseMobileCoverflowGate(source.replace("!mobileCards.matches&&", ""))).toThrow("exactly one");
  });
  it("provides phone CTA wrapping, input-safe dialog sizing and content-first video", () => {
    expect(phone).toContain("white-space:normal;text-align:center;max-width:100%;width:100%");
    expect(phone).toContain("#overview .video-panel{order:2}");
    expect(phone).toContain("#overview .video-panel+div{order:1}");
    expect(phone).toContain("max-height:calc(100svh - 32px)");
  });
  it("uses undistorted contained artwork and full-sized mobile carousel hit targets", () => {
    expect(phone).toContain("#features .peace-card-art img{height:174px;width:100%;object-fit:contain}");
    expect(phone).toContain("width:44px;height:44px;background:transparent");
    expect(phone).toContain("button.active::after{width:28px;background:var(--blue)}");
  });
  it("keeps short-screen and reduced-motion response copy readable", () => {
    expect(phone).toContain("@media(max-width:760px) and (max-height:650px)");
    expect(phone).toContain("@media(max-width:760px) and (prefers-reduced-motion:reduce)");
    expect(phone).toContain("#how .response-step{opacity:1}");
  });
  it("preserves protected source and other-page content outside the explicit footer exception", () => {
    for (const name of ["Dockerfile", "package.json", "pnpm-lock.yaml", "server/db.ts", "server/routers.ts", "client/src/App.tsx", "client/src/components/Navbar.tsx", "client/public/mysentry-homepage-v17.html", "client/src/components/public-shell/publicShellFragments.generated.ts"]) {
      expect(read(name)).toBe(previous(name));
    }
  });
});
