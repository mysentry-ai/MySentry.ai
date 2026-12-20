import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
vi.mock("@/components/Layout", () => ({ default: ({ children }: { children: React.ReactNode }) => React.createElement("main", null, children, React.createElement("footer", null, "Existing footer")) }));
vi.mock("@/components/SEO", () => ({ default: ({ schema }: { schema: object }) => React.createElement("script", { type: "application/ld+json" }, JSON.stringify(schema)) }));
vi.mock("@/components/PerformanceImage", () => ({ default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => React.createElement("img", props) }));
import Nurses, { nurseFaqs } from "./Nurses";
vi.stubGlobal("React", React);
const html = () => renderToStaticMarkup(React.createElement(Nurses));
const publicDir = path.resolve(import.meta.dirname, "../../public");
const source = readFileSync(path.resolve(import.meta.dirname, "Nurses.tsx"), "utf8");
describe("Nurses campaign landing", () => {
  it("uses exactly the requested twelve sections before the existing footer", () => {
    const rendered = html();
    const ids = [...rendered.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]);
    expect(ids).toEqual(["nurse-hero", "nurse-trust", "nurse-problem", "nurse-how", "nurse-features", "nurse-monitoring", "nurse-partnership", "nurse-testimonials", "nurse-privacy", "nurse-pricing", "nurse-faq", "nurse-final"]);
    expect(rendered.indexOf("<footer>")).toBeGreaterThan(rendered.indexOf('id="nurse-final"'));
  });
  it("targets both settings and labels perspectives rather than inventing quotes", () => {
    const rendered = html();
    expect(rendered).toContain("For homecare and hospital nurses");
    expect(rendered).toContain("Illustrative nurse perspectives, not customer quotations.");
    expect(rendered.match(/Fictional example\. Not a customer testimonial\./g)).toHaveLength(2);
    expect(rendered).toContain("Before the first visit.");
    expect(rendered).toContain("A difficult moment on a busy unit.");
    expect(rendered).not.toContain("<blockquote");
  });
  it("gives three setting problems before the three-step solution", () => {
    const rendered = html();
    expect(rendered.indexOf('id="nurse-problem"')).toBeLessThan(rendered.indexOf('id="nurse-how"'));
    expect(rendered).toContain("My shift is over. I still need to get home.");
    expect(rendered).toContain("Start your trial.");
  });
  it("separates the proposed inactive offer from current trial/download paths", () => {
    const rendered = html();
    expect(rendered).toContain('href="/download"');
    expect(rendered).toContain('href="/pricing#pricing-plans"');
    expect(rendered).toContain("Proposed offer. Not active. Pending approval.");
    expect(rendered).toContain("14-day trial");
    expect(rendered).toContain("$10 for the first paid month.");
    expect(rendered).toContain("Current website pricing remains unchanged.");
    expect(rendered).toContain("No promotion code or redemption is available.");
    const proposal = rendered.match(/<article class="nurse-draft-offer-card"[\s\S]*?<\/article>/)![0];
    expect(proposal).not.toContain('href="/download"');
    expect(proposal).not.toMatch(/<button|OfferCatalog|AggregateRating|Review"/);
    expect(rendered).not.toMatch(/no credit card|free for 7|7-day trial/i);
  });
  it("provides two local identical destination QR codes and partner links", () => {
    const rendered = html();
    expect(rendered.match(/src="\/nurses-20261203\/download-qr.svg"/g)).toHaveLength(2);
    expect(existsSync(path.join(publicDir, "nurses-20261203/download-qr.svg"))).toBe(true);
    expect(rendered).toContain('href="https://www.powerupnursing.com/"');
  });
  it("matches all visible FAQ answers to FAQPage schema", () => {
    const rendered = html();
    const schemaText = rendered.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1];
    const schema = JSON.parse(schemaText);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(nurseFaqs.length);
    nurseFaqs.forEach((faq, i) => {
      expect(schema.mainEntity[i].name).toBe(faq.question);
      expect(schema.mainEntity[i].acceptedAnswer.text).toBe(faq.answer);
      expect(rendered).toContain(faq.question.replaceAll("'", "&#x27;"));
    });
  });
  it("keeps material monitoring and patient privacy boundaries", () => {
    expect(source).toContain("included in your plan and enabled");
    expect(source).toContain("not continuous surveillance");
    expect(source).toContain("does not replace hospital security");
    expect(source).toContain("Do not enter patient identifiers or records");
    expect(source).toContain("does not guarantee dispatch or arrival");
    expect(source).not.toMatch(/[\u2013\u2014]/);
  });
  it("uses four keyboard accessible benefit tabs and reduced-motion cleanup", () => {
    const rendered = html();
    expect(rendered.match(/role="tab"/g)).toHaveLength(4);
    expect(rendered.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(rendered.match(/role="tabpanel"/g)).toHaveLength(4);
    expect(source).toContain('event.key === "ArrowRight"');
    expect(source).toContain('event.key === "End"');
    expect(source).toContain('prefers-reduced-motion: reduce');
    expect(source).toContain('observer?.disconnect()');
  });
});
