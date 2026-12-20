import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import postcss from "postcss";
import { describe, expect, it } from "vitest";
const root = path.resolve(import.meta.dirname, "..");
const read = (name: string) => readFileSync(path.join(root, name), "utf8");
const hash = (name: string) => createHash("sha256").update(read(name)).digest("hex");

describe("How It Works mobile-only follow-up", () => {
  it("preserves original bytes after reversing only the approved sitewide CTA corrections", () => {
    const ring = "https://ring.com/appstore/mysentry?q=mysen";
    const originalHow = read("shared/how-it-works-v14.ts")
      .replace(`class=\\"inline-link\\" href=\\"${ring}\\"`, 'class=\\"inline-link\\" href=\\"/integrations/ring\\"')
      .replaceAll(`href=\\"${ring}\\"`, 'href=\\"https://ring.com/appstore/mysentry\\"');
    expect(createHash("sha256").update(originalHow).digest("hex")).toBe("12300ede51ddd2bd7e392df73c0295fdfb42ceb3583f25cca61f510563a0c4c6");
    expect(hash("client/src/pages/how-it-works-v14.css")).toBe("48e1904a1ab9e8253d8d723d5e61eefa3d4f3f956386081e754ec35f66cb24a5");
    const name = "client/public/mysentry-homepage-v14.html";
    const before = execFileSync("git", ["show", `e080c279:${name}`], { cwd: root, encoding: "utf8" });
    const anchors = (source: string) => source.match(/<a\b[^>]*>/g) || [];
    const oldTags = anchors(before), newTags = anchors(read(name));
    expect(newTags).toHaveLength(oldTags.length);
    newTags.forEach((tag, i) => {
      if (tag === oldTags[i]) return;
      const oldHref = oldTags[i].match(/href="([^"]*)"/)![1];
      const newHref = tag.match(/href="([^"]*)"/)![1];
      expect([["https://mysentry.ai/integrations/ring", ring], ["https://mysentry.ai/features", "/features/crash-detection"]]).toContainEqual([oldHref, newHref]);
      expect(tag.replace(`href="${newHref}"`, `href="${oldHref}"`)).toBe(oldTags[i]);
    });
    let anchorIndex = 0;
    const restored = read(name).replace(/<a\b[^>]*>/g, () => oldTags[anchorIndex++]);
    expect(restored).toBe(before);
  });
  it("gates every added style to the page and small screens", () => {
    const css = read("client/src/pages/how-it-works-mobile.css");
    const ast = postcss.parse(css);
    let count = 0;
    ast.walkRules(rule => {
      count++;
      for (const selector of rule.selectors) expect(selector).toMatch(/^\.hiw-v14/);
      let parent: any = rule.parent;
      let gated = false;
      while (parent) {
        if (parent.type === "atrule" && parent.name === "media" && /max-width:\s*(?:760|980)px/.test(parent.params)) gated = true;
        parent = parent.parent;
      }
      expect(gated, rule.selector).toBe(true);
    });
    expect(count).toBeGreaterThan(10);
    expect(css).not.toMatch(/@import|url\(|overflow-x:\s*(?:hidden|clip)|\u2014/);
  });
  it("uses native details only for secondary content, not emergency qualifications or reviews", () => {
    const source = read("client/src/pages/how-it-works-mobile.ts");
    expect(source).toContain('createElement("details")');
    expect(source).toContain('createElement("summary")');
    for (const label of ["Watch setup and compatibility", "For business partners", "Illustrative safety use cases"]) expect(source).toContain(label);
    expect(source).not.toContain("actual-review");
    expect(source).not.toContain("service-terms");
    expect(source).not.toContain('open = true');
  });
  it("restores the original nodes and removes responsive listeners", () => {
    const source = read("client/src/pages/how-it-works-mobile.ts");
    expect(source).toContain("replaceWith(node)");
    expect(source).toContain("details.remove()");
    expect(source).toContain('removeEventListener("change", sync)');
    expect(source).toContain("if (disposed) return");
  });
  it("runs and disposes both lifecycle layers in the correct order", () => {
    const source = read("client/src/pages/HowItWorks.tsx");
    expect(source.indexOf("const disposeMobile")).toBeLessThan(source.indexOf("const disposePage"));
    expect(source).toMatch(/disposePage\(\);\s+disposeMobile\(\)/);
    expect(source).toContain('import "./how-it-works-mobile.css"');
  });
  it("contains no new network, database, alerts or persistent-storage behavior", () => {
    for (const file of ["client/src/pages/how-it-works-mobile.ts", "client/src/pages/how-it-works-v14.controller.ts"]) {
      expect(read(file)).not.toMatch(/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage)\b|https?:\/\/|\btrpc\./);
    }
  });
});
