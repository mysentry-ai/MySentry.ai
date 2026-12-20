import { EXACT_RING_PR_SLUG } from "../shared/seo/exact-ring-press-release";

/** Owner-authorized wording correction only. No DB connection or automatic writes. */
export const BLOG_TERM_REPLACEMENTS = [
  ["For eligible plans and alerts, 24/7 professional monitoring may review", "24/7 professional monitoring is included in all paid plans. For supported alerts, monitoring professionals may review"],
  ["When an eligible alert arrives, the 24/7 monitoring team may review", "24/7 professional monitoring is included in all paid plans. When a supported alert arrives, the monitoring team may review"],
  ["When an eligible alert reaches MySentry, the monitoring team may review", "24/7 professional monitoring is included in all paid plans. When a supported alert reaches MySentry, the monitoring team may review"],
  ["eligible monitoring", "24/7 professional monitoring included in all paid plans"],
  ["Review Plans and Eligibility", "Review Plans and Pricing"],
  ["review MySentry plans and eligibility", "review MySentry plans and pricing"],
  ["reviewing Pricing and plan eligibility", "reviewing Pricing and supported-device requirements"],
  ["Review current eligibility and terms before enrolling.", "Review current pricing, supported-device requirements, and terms before enrolling."],
  ["Review current eligibility and offer terms before enrolling.", "Review current pricing, supported-device requirements, and offer terms before enrolling."],
  ["Review Pricing for current plans and eligibility", "Review Pricing for current plans and supported-device requirements"],
  ["and plan eligibility", "and supported-device requirements"],
  ["for current plans and eligibility", "for current plans and supported-device requirements"],
] as const;

export function reviseBlogText(text: string): string {
  return BLOG_TERM_REPLACEMENTS.reduce((value, [before, after]) => value.split(before).join(after), text);
}

function reviseEditorJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(reviseEditorJson);
  if (value && typeof value === "object") {
    const node = value as Record<string, unknown>;
    return Object.fromEntries(Object.entries(node).map(([key, child]) => [
      key,
      key === "text" && typeof child === "string" ? reviseBlogText(child) : reviseEditorJson(child),
    ]));
  }
  return value;
}

export function reviseBlogRecord<T extends { slug: string }>(post: T): T {
  if (post.slug === EXACT_RING_PR_SLUG) return post;
  const result: Record<string, unknown> = { ...post };
  for (const field of ["contentHtml", "excerpt", "metaDescription", "ogDescription"]) {
    if (typeof result[field] === "string") result[field] = reviseBlogText(result[field] as string);
  }
  if (result.contentJson != null) result.contentJson = reviseEditorJson(result.contentJson);
  return result as T;
}
