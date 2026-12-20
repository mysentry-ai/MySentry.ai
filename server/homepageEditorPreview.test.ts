import fs from "node:fs";
import path from "node:path";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { getHomepageMockupElements } from "../client/src/preview/HomepageMockups";
import { homepageMockupDefaults, renderHomepageEditorPreview } from "./homepageEditorPreview";

const root = process.cwd();
const original = fs.readFileSync(path.join(root, "client/public/mysentry-homepage-v17.html"), "utf8");
const component = fs.readFileSync(path.join(root, "client/src/preview/HomepageMockups.tsx"), "utf8");
const keys = ["hero", "panic", "crash", "meetsafe", "automatedCall", "emergencyContacts", "health", "ring"] as const;
function elements() {
  const defaults = homepageMockupDefaults(original);
  return Object.fromEntries(keys.map(key => {
    const line = component.split("\n").findIndex(line => line.includes(`${key}: <img`)) + 1;
    expect(line).toBeGreaterThan(0);
    return [key, { props: { ...defaults[key], style: {}, "data-loc": `client/src/preview/HomepageMockups.tsx:${line}` } }];
  })) as Parameters<typeof renderHomepageEditorPreview>[1];
}

function stripPreviewOnly(html: string) {
  return html.replace(/ data-loc="client\/src\/preview\/HomepageMockups\.tsx:\d+" data-homepage-edit-key="[^"]+"/g, "")
    .replace(/<script id="homepage-editor-routes">[\s\S]*?<\/script>\n<style id="homepage-editor-hit-targets">[\s\S]*?<\/style>\n<script id="homepage-editor-mode">[\s\S]*?<\/script>/, "");
}

describe("staging-only editable exact homepage", () => {
  it("identifies exactly eight real mockups, excluding noscript clones", () => {
    const defaults = homepageMockupDefaults(original);
    expect(Object.keys(defaults)).toEqual(keys);
    expect(defaults.automatedCall["data-original-src" as keyof typeof defaults.automatedCall]).toBe("/manus-storage/automated_call_08c12f8e.svg");
    for (const props of Object.values(defaults)) {
      expect(props.src ?? props["data-deferred-src" as keyof typeof props]).toBeTruthy();
      expect(props.width).toBeTruthy();
      expect(props.height).toBeTruthy();
    }
  });

  it("retains every original byte except source metadata, tools and four harmless preview-only tag normalizations", () => {
    const preview = renderHomepageEditorPreview(original, elements());
    expect(stripPreviewOnly(preview)).toBe(original.replace(/(height="540")\/(\s+srcset=)/g, "$1$2"));
    expect((preview.match(/data-homepage-edit-key=/g) ?? []).length).toBe(8);
    const locations = Array.from(preview.matchAll(/data-loc="(client\/src\/preview\/[^\"]+)"/g)).map(match => match[1]);
    expect(new Set(locations).size).toBe(8);
  });

  it("applies only saved style properties with editor-equivalent priority", () => {
    const imageElements = elements();
    imageElements.hero.props.style = { width: "600px", height: "auto", marginLeft: 0 };
    const preview = renderHomepageEditorPreview(original, imageElements);
    expect(preview).toContain('style="width:600px !important;height:auto !important;margin-left:0 !important"');
    expect((preview.match(/style="width:600px/g) ?? []).length).toBe(1);
    expect(preview).toContain('data-original-src="assets/hero-mysentry-app-composite.svg"');
    expect(preview).toContain('srcset="');
  });

  it("projects the four owner-saved native JSX size and position edits without changing sibling mockups", () => {
    vi.stubGlobal("React", React);
    const actual = (() => {
      try { return getHomepageMockupElements(homepageMockupDefaults(original)); }
      finally { vi.unstubAllGlobals(); }
    })();
    const expected = {
      panic: { height: "380px", marginLeft: "-267px", marginTop: "-120px", width: "458px" },
      crash: { height: "389px", marginLeft: "-267px", marginTop: "-120px", width: "458px" },
      meetsafe: { height: "380px", marginLeft: "-267px", marginTop: "-120px", width: "458px" },
      automatedCall: { height: "380px", marginLeft: "-267px", marginTop: "-120px", width: "458px" },
    };
    for (const [key, style] of Object.entries(expected)) {
      expect(actual[key as keyof typeof actual].props.style).toEqual(style);
    }
    for (const key of ["hero", "emergencyContacts", "health", "ring"] as const) {
      expect(actual[key].props.style).toEqual({});
    }
    const mapped = Object.fromEntries(keys.map(key => [key, {
      props: { ...actual[key].props, "data-loc": elements()[key].props["data-loc"] },
    }])) as Parameters<typeof renderHomepageEditorPreview>[1];
    const preview = renderHomepageEditorPreview(original, mapped);
    const images = Array.from(preview.matchAll(/<img\b[^>]*data-homepage-edit-key="([^"]+)"[^>]*>/g));
    const stylesheet = preview.match(/<style id="homepage-editor-hit-targets">([\s\S]*?)<\/style>/)?.[1] ?? "";
    expect(stylesheet).toContain("@media(min-width:741px){");
    expect(images).toHaveLength(8);
    for (const [tag, key] of images) {
      expect(tag).not.toContain(' style="');
      if (key in expected) {
        const style = expected[key as keyof typeof expected];
        const rule = stylesheet.match(new RegExp(`data-homepage-edit-key="${key}"\\]\\{([^}]+)\\}`))?.[1];
        expect(rule).toBeTruthy();
        for (const [property, value] of Object.entries(style)) {
          const css = property.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
          expect(rule).toContain(`${css}:${value} !important`);
        }
      } else {
        expect(stylesheet).not.toContain(`data-homepage-edit-key="${key}"]{`);
      }
    }
  });

  it("scopes only the four approved size/position properties, keeping unrelated visual edits inline", () => {
    const mapped = elements();
    mapped.panic.props.style = { width: "458px", height: "380px", marginLeft: "-267px", marginTop: "-120px", opacity: 0.8 };
    const preview = renderHomepageEditorPreview(original, mapped);
    const tag = preview.match(/<img\b[^>]*data-homepage-edit-key="panic"[^>]*>/)?.[0] ?? "";
    expect(tag).toContain('style="opacity:0.8 !important"');
    expect(tag).not.toContain("width:458px");
    expect(preview).toContain('@media(min-width:741px){#how #storyPin .scene-stage img.scene-art[data-homepage-edit-key="panic"]{width:458px !important;height:380px !important;margin-left:-267px !important;margin-top:-120px !important}}');
  });

  it("does not annotate strings in scripts or styles or edit noscript duplicates", () => {
    const suffix = '<script>const fake = \'<img class="scene-art" data-scene="0">\';</script><style>/* <img class="scene-art" data-scene="0"> */</style>';
    expect(renderHomepageEditorPreview(original + suffix, elements())).toContain(suffix);
    const clones = Array.from(original.matchAll(/<noscript>[\s\S]*?<\/noscript>/g)).map(match => match[0]);
    const preview = renderHomepageEditorPreview(original, elements());
    for (const clone of clones) expect(preview).toContain(clone);
  });

  it("fails rather than silently mapping a missing or ambiguous target", () => {
    expect(() => homepageMockupDefaults(original.replace('class="main-art health-svg"', 'class="removed-health"'))).toThrow("Missing");
    expect(() => homepageMockupDefaults(original + '<img class="scene-art" data-scene="0">')).toThrow("Duplicate");
    const missing = elements();
    delete missing.hero.props["data-loc"];
    expect(() => renderHomepageEditorPreview(original, missing)).toThrow("genuine JSX location");
  });

  it("keeps public production HTML and the normal React app outside the preview adapter", () => {
    const dev = fs.readFileSync(path.join(root, "server/_core/vite.ts"), "utf8");
    const prod = fs.readFileSync(path.join(root, "server/_core/serve-static.ts"), "utf8");
    expect(dev).toContain('vite.ssrLoadModule("/src/preview/HomepageMockups.tsx")');
    expect(dev).toContain("vite.transformIndexHtml(req.originalUrl, document)");
    expect(prod).toContain(".sendFile(exactHomepagePath)");
    expect(prod).not.toContain("homepageEditorPreview");
    expect(component).not.toContain("index.css");
    expect(component).not.toContain("dangerouslySetInnerHTML");
    expect(component).not.toContain("../App");
  });
});
