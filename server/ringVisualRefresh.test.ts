import React, { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RingIntegration from "../client/src/pages/integrations/RingIntegration";

vi.mock("@/components/Layout", () => ({
  default: ({ children }: { children: ReactNode }) =>
    createElement("main", null, children),
}));
vi.mock("@/components/SEO", () => ({ default: () => null }));
beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => vi.unstubAllGlobals());

const source = readFileSync(
  new URL(
    "../client/src/pages/integrations/RingIntegration.tsx",
    import.meta.url
  ),
  "utf8"
);
const css = readFileSync(
  new URL("../client/src/pages/integrations/ring-visual.css", import.meta.url),
  "utf8"
);
const render = () => renderToStaticMarkup(createElement(RingIntegration));
const section = (html: string, id: string) =>
  html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))?.[0] || "";

describe("Ring visual-first refresh", () => {
  it("preserves the shared campaign shell, local emotional photo and labelled phone visual", () => {
    const html = render();
    expect(html).toContain('data-campaign-page="ring-households"');
    expect(html).toContain("Your wellbeing goes beyond the Ring camera.");
    expect(html).toContain(
      "Supplied product mockup. Illustrative screen, not a live account."
    );
    expect(html).toContain("Supplied MySentry product mockup");
    for (const name of [
      "family-phone-happy.jpg",
      "app-home.png",
      "happy-senior-watch.jpg",
      "happy-senior-hiking-800w.jpg",
    ]) {
      expect(
        existsSync(new URL(`../client/public/images/${name}`, import.meta.url))
      ).toBe(true);
    }
  });

  it("shows all three household problems before the feature answer", () => {
    const html = render();
    const problems = section(html, "household-blind-spots");
    expect(problems.match(/<article\b/g)).toHaveLength(3);
    for (const title of [
      "A change in a supported reading",
      "You need help away from the doorbell",
      "A fall while out walking",
    ])
      expect(problems).toContain(title);
    expect(problems).not.toContain('role="tabpanel"');
    expect(html.indexOf('id="household-blind-spots"')).toBeLessThan(
      html.indexOf('id="what-mysentry-adds"')
    );
    expect(section(html, "what-mysentry-adds")).toContain(
      "data-scene-switcher"
    );
  });

  it("provides three numbered setup actions with the existing icon-driven setup visual", () => {
    const setup = section(render(), "ring-linking");
    expect(setup.match(/<article\b/g)).toHaveLength(3);
    expect(setup).toContain("Get the app");
    expect(setup).toContain("Choose your permissions");
    expect(setup).toContain("Add your people and agree a plan");
    expect(setup).toContain("data-service-demo");
    expect(setup).toContain('href="/download"');
    expect(css).toContain("content: counter(ring-setup)");
  });

  it("links the traceable existing explainer without loading a player or autoplay", () => {
    const video = section(render(), "ring-explainer");
    const homepage = readFileSync(
      new URL(
        "../client/src/components/homepage/HomepageExperience.tsx",
        import.meta.url
      ),
      "utf8"
    );
    expect(homepage).toContain("7eT5sQQgsm8");
    expect(video).toContain(
      'href="https://www.youtube.com/watch?v=7eT5sQQgsm8"'
    );
    expect(video).toContain("https://i.ytimg.com/vi/7eT5sQQgsm8/hqdefault.jpg");
    expect(video).toContain("Play MySentry explainer on YouTube");
    expect(video).toContain(
      "not a Ring setup tutorial or a customer testimonial"
    );
    expect(video).not.toMatch(/<iframe|<video|autoplay/i);
  });

  it("retains paid-plan monitoring, regular pricing, Family capacity and separate Ring billing", () => {
    const html = render();
    expect(html).toContain(
      "24/7 professional monitoring included in all paid plans"
    );
    expect(html).toContain("$15/month or $144/year");
    expect(html).toContain("$30/month or $288/year");
    expect(html).toContain("you plus up to 5 loved ones, 6 people total");
    expect(html).toContain("$4.99/month per device");
    expect(html).toContain(
      "Cancelling one subscription does not cancel the other"
    );
    expect(html).toContain("7-day free trial. Cancel anytime.");
  });

  it("preserves health, GPS, Ring and emergency limits with scoped CSS and no new long dashes", () => {
    const html = render();
    expect(html).toContain("not diagnosis");
    expect(html).toContain(
      "GPS does not trigger Panic, 911, professional monitoring or Ring"
    );
    expect(html).toContain("No off-camera footage or camera-event escalation");
    expect(html).toContain("Call emergency services first when safe and able");
    expect(html).toContain("Ikarya Watch is Coming Soon");
    expect(source).not.toMatch(/[\u2013\u2014]/);
    const styles = css.replace(/\/\*[\s\S]*?\*\//g, "");
    for (const selector of styles.matchAll(/(?:^|[{}])\s*([^@\s{}][^{}]*)\{/g)) {
      expect(selector[1].trim()).toMatch(/^\.campaign-ring-households/);
    }
  });
});
