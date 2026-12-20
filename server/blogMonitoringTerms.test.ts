import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BLOG_TERM_REPLACEMENTS, reviseBlogRecord, reviseBlogText } from "../scripts/blog-monitoring-terms-20261220";
import { EXACT_RING_PR_CONTENT, EXACT_RING_PR_SLUG } from "../shared/seo/exact-ring-press-release";

const original = "For eligible plans and alerts, 24/7 professional monitoring may review available context, attempt contact, notify trusted contacts, and coordinate with emergency services when appropriate.";
const limitation = " Supported devices, alerts, permissions, connectivity, region, and service conditions apply. Detection, delivery, contact, dispatch, arrival, and outcomes are not guaranteed. MySentry does not replace emergency services or medical advice.";

describe("December 20 authorized blog wording correction", () => {
  it("states all-paid inclusion separately from conditional alert review", () => {
    expect(reviseBlogText(original + limitation)).toBe("24/7 professional monitoring is included in all paid plans. For supported alerts, monitoring professionals may review available context, attempt contact, notify trusted contacts, and coordinate with emergency services when appropriate." + limitation);
  });
  it.each(BLOG_TERM_REPLACEMENTS)("applies exactly the authorized phrase: %s", (before, after) => {
    expect(reviseBlogText(before)).toBe(after);
  });
  it("leaves supported device and feature eligibility untouched", () => {
    const text = "Wellness signals from eligible devices. An eligible incident may start a safety check. Eligible crash detection depends on settings and connectivity.";
    expect(reviseBlogText(text)).toBe(text);
  });
  it("preserves unrelated medical guidance, citations, HTML and direct emergency instructions", () => {
    const prefix = '<h3>When It Becomes an Emergency</h3><p>Call 911 when safe. <a href="https://www.cdc.gov/">CDC</a></p><p>';
    expect(reviseBlogText(prefix + original + limitation + "</p>")).toBe(prefix + reviseBlogText(original) + limitation + "</p>");
  });
  it("preserves the entire protected Ring record and exact historical article", () => {
    const record = { slug: EXACT_RING_PR_SLUG, contentHtml: EXACT_RING_PR_CONTENT, excerpt: original, contentJson: { type: "text", text: original } };
    expect(reviseBlogRecord(record)).toBe(record);
    expect(reviseBlogRecord(record).contentHtml).toBe(EXACT_RING_PR_CONTENT);
    expect(EXACT_RING_PR_CONTENT).toContain("24/7 professional monitoring on eligible plans");
  });
  it("updates editor text and HTML together, without changing link attributes or publication metadata", () => {
    const post = { slug: "example", status: "published", title: "Keep title", publishedAt: "2026-12-20", contentHtml: `<p>${original}</p>`, contentJson: { type: "doc", content: [{ type: "text", text: original, marks: [{ type: "link", attrs: { href: "/pricing#pricing-plans", title: original } }] }] } };
    const revised = reviseBlogRecord(post);
    expect(revised.contentHtml).toContain("included in all paid plans");
    expect((revised.contentJson as typeof post.contentJson).content[0].text).toBe(reviseBlogText(original));
    expect((revised.contentJson as typeof post.contentJson).content[0].marks).toEqual(post.contentJson.content[0].marks);
    expect({ ...revised, contentHtml: post.contentHtml, contentJson: post.contentJson }).toEqual(post);
  });
  it("is idempotent", () => {
    const once = reviseBlogText(original + limitation);
    expect(reviseBlogText(once)).toBe(once);
  });
  it("corrects eligibility labels split across links and editor nodes without changing the links", () => {
    const html = 'Review <a href="/pricing">Pricing</a> for current plans and eligibility. Compare options before reviewing <a href="/pricing">Pricing</a> and plan eligibility.';
    expect(reviseBlogText(html)).toBe('Review <a href="/pricing">Pricing</a> for current plans and supported-device requirements. Compare options before reviewing <a href="/pricing">Pricing</a> and supported-device requirements.');
    const post = { slug: "example", contentJson: { type: "text", text: " for current plans and eligibility, then " } };
    expect(reviseBlogRecord(post).contentJson.text).toBe(" for current plans and supported-device requirements, then ");
  });
  it("adds no em dashes and introduces no outcome guarantees", () => {
    for (const [, after] of BLOG_TERM_REPLACEMENTS) {
      expect(after).not.toMatch(/[\u2013\u2014]/);
      expect(after).not.toMatch(/guaranteed|always|will dispatch|will arrive|prevent/);
    }
  });
  it("uses regular pricing and six-person Family capacity in the shared blog CTA", () => {
    const source = readFileSync(new URL("../client/src/components/BlogCTA.tsx", import.meta.url), "utf8");
    expect(source).toContain("Individual $15/month");
    expect(source).toContain("Family $30/month for you plus up to 5 loved ones, 6 people total");
    expect(source).toContain("24/7 professional monitoring is included in all paid plans");
    expect(source).toContain("Review Plans and Pricing");
    expect(source).toContain('href="/pricing#pricing-plans"');
    expect(source).not.toMatch(/\$(?:10|20)\b|Review Plans and Eligibility|[\u2013\u2014]/);
  });
});
