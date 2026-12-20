import delivery from '../shared/performance-image-delivery.json';
import { normalizeHomepageServiceCopy } from './serviceCopyPreservation';

export const VIDEO_FALLBACK = '<a class="video-caption" href="https://www.youtube.com/watch?v=7eT5sQQgsm8" target="_blank" rel="noopener noreferrer" aria-label="Watch MySentry overview on YouTube (opens in a new tab)"><span class="video-play" aria-hidden="true">▶</span> See How MySentry Works</a>';

/** November 30 owner-approved supporting text only. No headline, design or motion changes. */
export const HOMEPAGE_DOCUMENT_COPY = [
  ['MySentry alerts the people you trust and can connect you to 24/7 help to arrange emergency assistance when you need it.', 'MySentry can send safety alerts to chosen contacts. Eligible 24/7 monitoring agents can review alerts and coordinate next steps.'],
  ['MySentry lets your trusted people know and can connect you with 24/7 support to help arrange emergency assistance and keep your family informed.', 'Start an alert or a supported Safety Check. Share permitted details with chosen contacts. Eligible monitoring can review alerts and help coordinate next steps.'],
  ['Send an alert', 'Start an alert'],
  ['Get help moving', 'Share allowed details'],
  ['Keep family informed', 'Review next steps'],
  ['Urgent alerts can reach professional monitoring, where assistance is coordinated when needed, and family stays informed.', 'When enabled and included in your plan, 24/7 monitoring can review available alert details and help coordinate next steps.'],
  ['On plans with professional monitoring, the team can review an alert and contact emergency services when appropriate. Actual dispatch and arrival depend on the situation and service conditions.', 'Eligible monitoring may review an alert and contact emergency services when appropriate. Dispatch and arrival are not guaranteed. Call 911 or local emergency services directly when safe and able.'],
] as const;

/** Historical guards reverse exact approved text only; all other bytes remain protected. */
export function normalizeHomepageDocumentCopy(html: string): string {
  return HOMEPAGE_DOCUMENT_COPY.reduce((current, [before, after]) => {
    if (current.split(after).length > 2) throw new Error('Duplicated approved homepage copy');
    return current.replace(after, before);
  }, normalizeHomepageServiceCopy(html));
}

/** Test-only allowlist. Unknown image destinations or other source changes remain failures. */
export function normalizeHomepageResilience(html: string): string {
  return normalizeHomepageDocumentCopy(html).replace(/<img\b[^>]*>/g, tag => {
    const fallback = tag.match(/ data-image-fallback="([^"]+)"/);
    if (!fallback) return tag;
    const source = tag.match(/data-original-src="([^"]+)"/)?.[1] ?? '';
    const original = (delivery as Record<string, { original: string }>)[source]?.original;
    if (fallback[1] !== original) throw new Error('Unverified original-image fallback');
    return tag.replace(fallback[0], '');
  })
    // Owner-approved head metadata only; all existing body/style/script guards remain.
    .replace('<meta name="facebook-domain-verification" content="zybf8i6ichc8jxbdnecqe9szzc017j" />\n', '')
    .replace('<script defer src="/mysentry-image-recovery.js"></script>\n', '')
    .replace(VIDEO_FALLBACK, '<span class="video-caption"><span class="video-play">▶</span> See How MySentry Works</span>')
    .replace('?rel=0&playsinline=1', '?rel=0&autoplay=1')
    .replace("iframe.allow='accelerometer; clipboard-write;", "iframe.allow='accelerometer; autoplay; clipboard-write;");
}
