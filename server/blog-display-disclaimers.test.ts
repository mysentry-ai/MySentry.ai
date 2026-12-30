import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { blogDisplayWordCount, removeBlogDisplayDisclaimers } from "../shared/blog-display-disclaimers";
import { EXACT_RING_PR_CONTENT, EXACT_RING_PR_SLUG } from "../shared/seo/exact-ring-press-release";

const clean = (html: string, path = "family-safety-guide") => removeBlogDisplayDisclaimers(html, path);

describe("bounded deletion-only public article HTML", () => {
  it("removes a pure MySentry medical disclaimer paragraph and list item", () => {
    const html = '<section><h2>Prepare your plan</h2><p>MySentry is not a medical device.</p><ul><li>MySentry does not replace emergency services or medical advice.</li><li>Enable fall detection on your watch.</li></ul></section>';
    expect(clean(html)).toBe('<section><h2>Prepare your plan</h2><ul><li>Enable fall detection on your watch.</li></ul></section>');
  });

  it("keeps a helpful answer when removing a separate not-guaranteed sentence", () => {
    const html = '<p>Choose a contact and a return time. Alert delivery is not guaranteed.</p>';
    expect(clean(html)).toBe('<p>Choose a contact and a return time.</p>');
  });

  it.each(["not guaranteed", "notguaranteed"])("deletes a %s suffix without rewriting the useful answer", clause => {
    const html = `<p>MySentry sends an alert to your contacts, but delivery is ${clause}.</p>`;
    expect(clean(html)).toBe('<p>MySentry sends an alert to your contacts.</p>');
  });

  it("handles a semicolon caveat while retaining the original punctuation", () => {
    expect(clean('<li>Choose who receives updates; response is not guaranteed!</li>')).toBe('<li>Choose who receives updates!</li>');
  });

  it("retains useful compatibility instructions and medical article subject advice verbatim", () => {
    const html = '<h2>When to seek medical advice</h2><p>Seek medical advice for chest pain. Call local emergency services when needed.</p><p>Fall detection must be enabled. A supported device is required. Keep your phone charged and enable permissions.</p><p>This medicine does not prevent every symptom. Treatment outcomes are not guaranteed.</p>';
    expect(clean(html)).toBe(html);
  });

  it("retains manufacturer facts, prices, trial terms, citations, images and links", () => {
    const html = '<p>Apple Watch does not detect every fall. Individual: $9.99/month. 7-day free trial, cancel anytime.</p><p><a href="/requirements">MySentry is not a medical device.</a></p><p>According to <cite>Apple</cite>, detection is not guaranteed.<sup><a href="https://support.apple.com/">1</a></sup></p><p>MySentry is not a medical device.<img src="/watch.jpg" alt="MySentry is not a medical device."></p>';
    const output = clean(html);
    expect(output).toContain('<p>Apple Watch does not detect every fall. Individual: $9.99/month. 7-day free trial, cancel anytime.</p>');
    expect(output).toContain('<a href="/requirements">MySentry is not a medical device.</a>');
    expect(output).toContain('<cite>Apple</cite>');
    expect(output).toContain('<sup><a href="https://support.apple.com/">1</a></sup>');
    expect(output).toContain('<img src="/watch.jpg" alt="MySentry is not a medical device.">');
  });

  it("preserves save-only notices and functional live regions", () => {
    const html = '<p data-capture-status="true">MySentry is not a medical device.</p><div aria-live="polite"><p>Delivery is not guaranteed.</p></div><p>This form saves your information only and does not send email.</p>';
    expect(clean(html)).toBe(html);
  });

  it.each(["/legal", "/legal/medical", "/privacy", "/privacy-policy", "/terms", "/terms-of-service", "https://mysentry.ai/terms-of-use?from=blog"])("protects legal content at %s", path => {
    const html = '<p>MySentry is not a medical device.</p>';
    expect(clean(html, path)).toBe(html);
  });

  it("preserves the exact Ring release byte-for-byte, including synthetic caveats", () => {
    const html = `${EXACT_RING_PR_CONTENT}<p>Delivery is not guaranteed.</p>`;
    expect(clean(html, EXACT_RING_PR_SLUG)).toBe(html);
    expect(clean(html, `/blog/${EXACT_RING_PR_SLUG}`)).toBe(html);
    expect(clean('<p>Delivery is not guaranteed.</p>', `${EXACT_RING_PR_SLUG}-updated`)).toBe('');
  });

  it("keeps headings, alt text, attributes and nested useful markup intact", () => {
    const html = '<section><h2>MySentry is not a medical device.</h2><p class="answer" title="Delivery is not guaranteed.">Choose <strong>a contact</strong>. <em>Delivery is not guaranteed.</em></p><img src="/watch.jpg" alt="Delivery is not guaranteed."></section>';
    expect(clean(html)).toBe('<section><h2>MySentry is not a medical device.</h2><p class="answer" title="Delivery is not guaranteed.">Choose <strong>a contact</strong>.</p><img src="/watch.jpg" alt="Delivery is not guaranteed."></section>');
  });

  it("removes a caveat that crosses formatting tags without unbalancing them", () => {
    const html = '<p>Choose <b>a contact. Delivery is not guaranteed.</b></p>';
    expect(clean(html)).toBe('<p>Choose <b>a contact.</b></p>');
    expect(clean('<p><strong>MySentry</strong> is not a medical device.</p>')).toBe('');
  });

  it("retains pronoun-led manufacturer facts and medical treatment advice", () => {
    const html = '<p>Apple Watch has several sensors. It is not a medical device.</p><p>Ask about treatment options. Outcomes are not guaranteed.</p>';
    expect(clean(html)).toBe(html);
    expect(clean('<p>Compare Apple Watch. MySentry is not a medical device.</p>')).toBe('<p>Compare Apple Watch.</p>');
  });

  it("retains a caveat-only FAQ answer rather than creating an empty disclosure", () => {
    const html = '<details><summary>Does it diagnose a condition?</summary><p>MySentry is not a medical device.</p></details>';
    expect(clean(html)).toBe(html);
    expect(clean('<details><summary>How do I use it?</summary><p>Choose a contact. Delivery is not guaranteed.</p></details>')).toBe('<details><summary>How do I use it?</summary><p>Choose a contact.</p></details>');
  });

  it("recognizes HTML entities but preserves untouched entity spelling", () => {
    expect(clean('<p>Choose A &amp; B. Delivery is not&nbsp;guaranteed.</p>')).toBe('<p>Choose A &amp; B.</p>');
  });

  it("retains ambiguous combined claims, linked caveats, and malformed HTML", () => {
    const cases = [
      '<p>MySentry is not a medical device and can help you plan.</p>',
      '<p>MySentry cannot guarantee a response, so arrange a backup contact.</p>',
      '<p>Some features depend on <a href="/requirements">supported devices</a>.</p>',
      '<p>MySentry is not a medical device.</div>',
      '<ul><li>Delivery is not guaranteed.</ul>',
      '<p>MySentry is not a medical device.<b>Helpful text.</p>',
    ];
    for (const html of cases) expect(clean(html)).toBe(html);
  });

  it("retains code, protected subtrees, and oversized inputs", () => {
    expect(clean('<pre><p>Delivery is not guaranteed.</p></pre>')).toBe('<pre><p>Delivery is not guaranteed.</p></pre>');
    const html = `<p>Delivery is not guaranteed.</p>${'x'.repeat(250_000)}`;
    expect(clean(html)).toBe(html);
  });

  it("is idempotent and produces only a subsequence of the input HTML", () => {
    const html = '<p>Choose <strong>a contact</strong>. Delivery is not guaranteed.</p><p>MySentry is not a medical device.</p>';
    const output = clean(html);
    expect(clean(output)).toBe(output);
    let cursor = 0;
    for (const character of output) {
      cursor = html.indexOf(character, cursor);
      expect(cursor).toBeGreaterThanOrEqual(0);
      cursor++;
    }
  });

  it("counts retained article words, while the client keeps its exact legacy Ring expression", () => {
    const output = clean('<p>Choose a contact.</p><p>MySentry is not a medical device.</p>');
    expect(blogDisplayWordCount(output)).toBe(3);
    expect(blogDisplayWordCount('')).toBe(0);
    const source = readFileSync(new URL('../client/src/pages/BlogPost.tsx', import.meta.url), 'utf8');
    expect(source).toContain("? post.contentHtml ? post.contentHtml.replace(/<[^>]*>/g, '').split(/\\s+/).length : undefined");
    expect(source).toContain('blogDisplayWordCount(displayContentHtml)');
    expect(source).toContain("? optimizePublicImageHtml(post.contentHtml || '')");
    expect(source).toContain('withCurrentMonthlyArticlePrices(displayContentHtml)');
  });
});
