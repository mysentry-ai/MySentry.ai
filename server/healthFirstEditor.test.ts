import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { v14MockupDefaults, renderV14EditorPreview } from "./v14HomepageEditorPreview";
import { v14MockupKeys } from "../client/src/preview/V14HomepageMockups";
const html = readFileSync("client/public/mysentry-homepage-v14.html", "utf8");
describe("Health-first homepage editor compatibility", () => {
  it("maps the people-photo hero and twelve native mockups without a preview 500", () => {
    const defaults = v14MockupDefaults(html);
    expect(Object.keys(defaults)).toHaveLength(13);
    expect(defaults.hero.className).toContain("hero-people-photo");
    expect(defaults.hero.src).toContain("family-relaxing-together-at-home.webp");
    for (const key of v14MockupKeys) expect(defaults[key].src).toBeTruthy();
  });
  it("preserves strict unique-key validation and edit locations", () => {
    expect(() => v14MockupDefaults(html+'<img class="hero-people-photo" src="/duplicate.webp">')).toThrow();
    const defaults = v14MockupDefaults(html);
    const elements = Object.fromEntries(v14MockupKeys.map((key, index) => [key, {props:{...defaults[key],"data-loc":`client/src/preview/V14HomepageMockups.tsx:${index+10}:11`}}]));
    const preview = renderV14EditorPreview(html, elements as Parameters<typeof renderV14EditorPreview>[1]);
    expect((preview.match(/data-homepage-edit-key="/g) || [])).toHaveLength(13);
    expect(preview).toContain('data-homepage-edit-key="hero"');
    expect(preview).toContain("Who are you protecting today?");
  });
});
