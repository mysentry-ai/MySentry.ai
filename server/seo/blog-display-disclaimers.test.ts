import { describe, expect, it, vi } from "vitest";
import { EXACT_RING_PR_SLUG } from "../../shared/seo/exact-ring-press-release";

const { resolvePublicBlogBySlug } = vi.hoisted(() => ({ resolvePublicBlogBySlug: vi.fn() }));
vi.mock("../publicBlogResolver", () => ({ resolvePublicBlogBySlug }));

import { resolveMeta } from "./resolve-meta";
import { renderSeoHtml } from "./render-seo-html";

const template = '<html><head><title>MySentry</title></head><body><div id="root"></div></body></html>';
const makePost = (slug: string, contentHtml: string) => ({
  slug,
  title: "Plan your safety check-in",
  metaTitle: null,
  metaDescription: "A practical plan for your next outing.",
  excerpt: "A practical plan for your next outing.",
  contentHtml,
  heroImageUrl: null,
  ogImageUrl: null,
  authorName: "MySentry Editorial Team",
  publishedAt: new Date('2026-12-30T00:00:00.000Z'),
  updatedAt: new Date('2026-12-30T00:00:00.000Z'),
  isIndexed: true,
  isFollowed: true,
});

describe("initial article disclaimer deletion at metadata ownership boundary", () => {
  it("renders cleaned article HTML without mutating the resolved article object", async () => {
    const slug = 'runtime-disclaimer-removal-test';
    const html = '<section><h2>Your plan</h2><p>Choose a contact, but delivery is not guaranteed.</p><p>MySentry is not a medical device.</p><p>Keep your phone charged.</p></section>';
    const post = makePost(slug, html);
    resolvePublicBlogBySlug.mockResolvedValueOnce({ post, redirect: false, newSlug: null });
    const meta = await resolveMeta(`/blog/${slug}`, 'https://mysentry.ai');
    expect(meta.articleHtml).toBe('<section><h2>Your plan</h2><p>Choose a contact.</p><p>Keep your phone charged.</p></section>');
    expect(post.contentHtml).toBe(html);
    const rendered = renderSeoHtml(template, meta);
    expect(rendered).toContain(meta.articleHtml);
    expect(rendered).not.toContain('not guaranteed');
    expect(rendered).not.toContain('not a medical device');
    expect(rendered).toContain('<h2>Your plan</h2>');
  });

  it("leaves the exact Ring article untouched at the same boundary", async () => {
    const html = '<p>MySentry is not a medical device.</p><p>Ring: $4.99/month per device.</p>';
    const post = makePost(EXACT_RING_PR_SLUG, html);
    resolvePublicBlogBySlug.mockResolvedValueOnce({ post, redirect: false, newSlug: null });
    const meta = await resolveMeta(`/blog/${EXACT_RING_PR_SLUG}`, 'https://mysentry.ai');
    expect(meta.articleHtml).toBe(html);
    expect(renderSeoHtml(template, meta)).toContain(html);
    expect(post.contentHtml).toBe(html);
  });
});
