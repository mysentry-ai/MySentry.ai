import crypto from "node:crypto";
import { normalizeHomepageResilience, VIDEO_FALLBACK } from "./homepageResiliencePreservation";
import fs from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";

const script = fs.readFileSync("client/public/mysentry-image-recovery.js", "utf8");
function harness() {
  const listeners: Record<string, Function> = {}, windowListeners: Record<string, Function> = {}, requests: string[] = [], observers: any[] = [];
  const image = (source: string, selected: string, fallback: string | null = null) => {
    const attributes: Record<string, string> = { src: source, srcset: selected + " 960w" };
    if (fallback) attributes["data-image-fallback"] = fallback;
    let src = source;
    const img: any = {
      tagName: "IMG", dataset: {}, complete: false, naturalWidth: 0, currentSrc: selected,
      get src() { return src; }, set src(v: string) { src = v; requests.push(v); },
      getAttribute: (key: string) => attributes[key] ?? null,
      removeAttribute: (key: string) => { delete attributes[key]; },
      getBoundingClientRect: () => ({ top: 2000, bottom: 2300, width: 320, height: 300 }),
      addEventListener: () => {}, attributes,
    };
    return img;
  };
  const picture = image('/performance-art/default.webp', 'https://mysentry.ai/performance-art/small.webp', '/performance-art/original.svg');
  const logo = image('/performance-art/logo.webp', 'https://mysentry.ai/performance-art/logo.webp');logo.complete = true;logo.naturalWidth = 200;
  const document: any = { readyState: 'complete', hidden: false, addEventListener: (type: string, fn: Function) => { listeners[type] = fn; }, querySelectorAll: (s: string) => s === 'img' ? [logo, picture] : s.includes('.brand') ? [logo] : [picture] };
  const navigator = { onLine: true };
  const IO = class { constructor(public fn: Function) { observers.push(this); } observe() {} };
  const window: any = { IntersectionObserver: IO, addEventListener: (type: string, fn: Function) => { windowListeners[type] = fn; } };
  const context: any = { window, document, navigator, location: { origin: 'https://mysentry.ai', href: 'https://mysentry.ai/' }, URL, innerHeight: 844, IntersectionObserver: IO };
  vm.runInNewContext(script, context);
  return { picture, image, navigator, requests, observers, error: (img = picture) => listeners.error({ target: img }), online: () => windowListeners.online(), rerun: () => vm.runInNewContext(script, context) };
}

describe('homepage same-original image recovery', () => {
  it('tries the default source before the verified original when a responsive candidate fails', () => {
    const h = harness();h.error();
    expect(h.requests).toEqual(['https://mysentry.ai/performance-art/default.webp']);
    expect(h.picture.attributes.srcset).toBeUndefined();
    h.picture.currentSrc = h.requests[0];h.error();
    expect(h.requests).toEqual(['https://mysentry.ai/performance-art/default.webp', 'https://mysentry.ai/performance-art/original.svg']);
    h.error();h.error();expect(h.requests).toHaveLength(2);
  });
  it('retries an interrupted original once without a redirect loop', () => {
    const h = harness();const img = h.image('/performance-art/photo.webp', 'https://mysentry.ai/performance-art/photo.webp');
    h.error(img);img.currentSrc = h.requests[0];h.error(img);h.error(img);
    expect(h.requests).toEqual(['https://mysentry.ai/performance-art/photo.webp?mysentry-image-retry=1']);
  });
  it('never follows cross-origin or unrelated fallback URLs', () => {
    for (const fallback of ['https://example.com/image.svg', '/admin/image.svg', 'javascript:alert(1)']) {
      const h = harness();const img = h.image('/performance-art/photo.webp', 'https://mysentry.ai/performance-art/photo.webp', fallback);
      h.error(img);img.currentSrc = h.requests[0];h.error(img);
      expect(h.requests).toHaveLength(1);expect(h.requests[0]).toContain('/performance-art/photo.webp');
    }
  });
  it('does not retry while offline and recovers the visible failed image on reconnection', () => {
    const h = harness();h.navigator.onLine = false;h.error();expect(h.requests).toEqual([]);
    h.picture.complete = true;h.picture.getBoundingClientRect = () => ({ top: 100, bottom: 400, width: 320, height: 300 });
    h.navigator.onLine = true;h.online();expect(h.requests).toHaveLength(1);
  });
  it('does not warm offscreen section images during initial startup and installs once', () => {
    const h = harness();expect(h.picture.loading).toBeUndefined();expect(h.requests).toEqual([]);
    expect(h.observers).toHaveLength(2);h.rerun();expect(h.observers).toHaveLength(2);
  });
  it('prioritizes a section visual when it actually enters the viewport', () => {
    const h = harness();h.observers[1].fn([{ isIntersecting: true, target: h.picture }]);
    expect(h.picture.loading).toBe('eager');expect(h.picture.fetchPriority).toBe('high');
  });
});


describe('focused homepage resilience source scope', () => {
  const html = fs.readFileSync('client/public/mysentry-homepage-v17.html', 'utf8');
  it('retains all original homepage bytes outside the strictly verified recovery and video fallback edits', () => {
    expect(crypto.createHash('sha256').update(normalizeHomepageResilience(html)).digest('hex')).toBe('b3e3190799551a91dfa9ee33f5a367df61a995cc66695309edd5d443133d83a9');
  });
  it('keeps a direct watch link outside the replaceable video frame and loads no iframe on initial render', () => {
    expect(html).toContain(VIDEO_FALLBACK);
    expect(html).toContain('<script defer src="/mysentry-image-recovery.js"></script>');
    expect(html).toContain('?rel=0&playsinline=1');
    expect(html).not.toContain('?rel=0&autoplay=1');
    expect(html).not.toContain('<iframe');
    expect(html.indexOf(VIDEO_FALLBACK)).toBeGreaterThan(html.indexOf('</div>',html.indexOf('class="intro-video-frame"')));
  });
});
