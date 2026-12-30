import { EXACT_RING_PR_SLUG } from "./seo/exact-ring-press-release";

const MAX_HTML_LENGTH = 250_000;
const MAX_BLOCK_LENGTH = 20_000;
const MAX_TAGS = 10_000;
const VOID_TAGS = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));
const PROTECTED_TAGS = new Set("h1 h2 h3 h4 h5 h6 script style pre code textarea template noscript svg math button form".split(" "));
const INLINE_TAGS = new Set("a abbr b br cite em i img mark small span strong sub sup u".split(" "));
const TAG_PATTERN = /<!--[\s\S]*?-->|<\/?[a-z][^>"']*(?:"[^"]*"[^>"']*|'[^']*'[^>"']*)*>/gi;

type Tag = { start: number; end: number; name: string; closing: boolean; raw: string };
type Range = { start: number; end: number };
type Frame = { tag: Tag; protected: boolean; inDetails: boolean };

function tagsIn(html: string): Tag[] {
  return Array.from(html.matchAll(TAG_PATTERN), match => ({
    start: match.index!,
    end: match.index! + match[0].length,
    name: match[0].match(/^<\/?([a-z][\w:-]*)/i)?.[1].toLowerCase() ?? "!comment",
    closing: /^<\//.test(match[0]),
    raw: match[0],
  }));
}

function protectedAttributes(raw: string): boolean {
  return /(?:aria-live\s*=|data-capture-status\b|approved-capture-status\b|data-disclaimer-preserve\b)/i.test(raw);
}

/** Exact release and legal sections are outside this display-only operation. */
export function isProtectedDisclaimerPath(slugOrPath: string): boolean {
  const path = slugOrPath.split(/[?#]/, 1)[0].replace(/^https?:\/\/[^/]+/i, "");
  const parts = path.split("/").filter(Boolean);
  return parts.at(-1) === EXACT_RING_PR_SLUG || parts.some(part =>
    /^(?:legal|privacy(?:-policy)?|terms(?:-of-(?:service|use))?)$/i.test(part),
  );
}

// Complete clauses only: no generic matching on medical subjects, "not", or "requires".
const SUBJECT = "(?:MySentry|this (?:app|service)|the (?:app|service)|it)";
const MEDICAL_ITEMS = "(?:medical advice|medical diagnos(?:is|es)|diagnos(?:is|es)|treatment)";
const REPLACEMENT_ITEMS = "(?:medical advice|professional medical advice|medical care|emergency services|local emergency services|calling (?:911|local emergency services))";
const ITEM_JOIN = "(?:,\\s*(?:(?:and|or)\\s+)?|\\s+(?:and|or)\\s+)";
const SERVICE_FACTORS = "(?:supported devices|compatible devices|device|devices|region|permissions|phone permissions|connectivity|connection|app state|service availability|plan|setup)";
const OTHER_SUBJECT = /\b(?:Apple|Samsung|Google|Fitbit|Garmin|Oura|Ring|Amazon|Noonlight|Life Alert|Medical Guardian|medicine|medication|treatment|therapy|surgery)\b/i;
const PURE_CAVEATS = [
  new RegExp(`^${SUBJECT} (?:is not|isn't|isn’t) (?:a |an )?(?:medical device|medical alert system|substitute for ${REPLACEMENT_ITEMS}|replacement for ${REPLACEMENT_ITEMS})$`, "i"),
  new RegExp(`^${SUBJECT} (?:does not|doesn't|doesn’t) (?:provide|offer) ${MEDICAL_ITEMS}(?:${ITEM_JOIN}${MEDICAL_ITEMS})*$`, "i"),
  new RegExp(`^${SUBJECT} (?:does not|doesn't|doesn’t) replace ${REPLACEMENT_ITEMS}(?:${ITEM_JOIN}${REPLACEMENT_ITEMS})*$`, "i"),
  new RegExp(`^${SUBJECT} (?:does not|doesn't|doesn’t) (?:diagnose|treat|prevent|predict)(?:${ITEM_JOIN}(?:diagnose|treat|prevent|predict))* (?:a condition|medical conditions|disease|diseases)$`, "i"),
  /^(?:this (?:article|content|information)|the (?:article|content|information)) is (?:for )?(?:general )?(?:informational|educational) purposes only$/i,
  /^(?:this (?:article|content|information)|the (?:article|content|information)) (?:is not|does not (?:constitute|provide)) medical advice$/i,
  /^(?:not medical advice|not a medical device)$/i,
  /^(?:(?:MySentry )?(?:detection|fall detection|crash detection|alert delivery|delivery|contact|response|emergency response|dispatch|arrival|outcomes?) (?:is|are) |(?:it is |this is )?)not\s*guaranteed$/i,
  /^(?:MySentry |it )?(?:cannot|does not) guarantee (?:detection|a response|emergency response|dispatch|arrival|an outcome|outcomes|every (?:fall|crash|incident)|all (?:falls|crashes|incidents))$/i,
  /^(?:not every (?:fall|crash|incident)|not all (?:falls|crashes|incidents)) (?:is|are|will be|can be) detected$/i,
  new RegExp(`^(?:features|feature availability|availability|alert delivery|response timing) (?:depend(?:s)? on|var(?:y|ies) by|is subject to) ${SERVICE_FACTORS}(?:${ITEM_JOIN}${SERVICE_FACTORS})*$`, "i"),
];

function isPureCaveat(text: string): boolean {
  const normalized = text.replace(/\s+/g, " ").trim()
    .replace(/^(?:medical )?disclaimer:\s*/i, "").replace(/[.!?]+$/, "").trim();
  return PURE_CAVEATS.some(pattern => pattern.test(normalized));
}

function caveatRanges(text: string): Range[] {
  const ranges: Range[] = [];
  let start = 0;
  const otherSubject = OTHER_SUBJECT.test(text);
  const sentences = Array.from(text.matchAll(/[.!?](?=\s+[A-Z0-9]|$)/g), match => match.index! + 1);
  if (sentences.at(-1) !== text.length) sentences.push(text.length);
  for (const end of sentences) {
    const sentence = text.slice(start, end);
    // Bare pronouns and generic outcome wording can describe another product or
    // medical treatment. Keep that context unless the sentence names MySentry.
    if (otherSubject && !/^\s*(?:(?:medical )?disclaimer:\s*)?MySentry\b/i.test(sentence)) {
      start = end;
      continue;
    }
    if (isPureCaveat(sentence)) {
      ranges.push({ start, end });
    } else {
      // Keep the useful prefix AND its original terminal punctuation. Only delete
      // a suffix when the whole remainder is one of the complete clauses above.
      const connectors = sentence.matchAll(/,\s*but\s+|;\s*(?:but\s+)?|\s+but\s+|,\s*(?=not (?:medical advice|a medical device|a guarantee))/gi);
      for (const connector of Array.from(connectors)) {
        const suffix = sentence.slice(connector.index! + connector[0].length);
        if (!sentence.slice(0, connector.index).trim() || !isPureCaveat(suffix)) continue;
        const punctuation = sentence.match(/[.!?]+\s*$/)?.[0].length ?? 0;
        ranges.push({ start: start + connector.index!, end: end - punctuation });
        break;
      }
    }
    start = end;
  }
  return ranges;
}

function decodeEntity(entity: string): string {
  const named: Record<string, string> = { "&nbsp;": " ", "&amp;": "&", "&apos;": "'", "&quot;": '"', "&rsquo;": "’" };
  if (named[entity.toLowerCase()]) return named[entity.toLowerCase()];
  const numeric = entity.match(/^&#(x[0-9a-f]+|\d+);$/i)?.[1];
  if (!numeric) return entity;
  const code = Number.parseInt(numeric.replace(/^x/i, ""), /^x/i.test(numeric) ? 16 : 10);
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
}

function deleteFromBlock(html: string, opening: Tag, closing: Tag, tags: Tag[], preserveWholeBlock: boolean): Range[] {
  const bodyStart = opening.end;
  const bodyEnd = closing.start;
  if (bodyEnd - bodyStart > MAX_BLOCK_LENGTH) return [];
  const innerTags = tags.filter(tag => tag.start >= bodyStart && tag.end <= bodyEnd);
  // Complex/nested blocks, citations and functional notices are retained.
  if (innerTags.some(tag => !INLINE_TAGS.has(tag.name) || protectedAttributes(tag.raw))) return [];

  let text = "";
  const offsets: Range[] = [];
  const protectedText: Range[] = [];
  let cursor = bodyStart;
  let linkDepth = 0;
  const appendText = (start: number, end: number) => {
    const raw = html.slice(start, end);
    for (const match of Array.from(raw.matchAll(/&(?:#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z]+);|[\s\S]/g))) {
      const decoded = decodeEntity(match[0]);
      const range = { start: start + match.index!, end: start + match.index! + match[0].length };
      for (let i = 0; i < decoded.length; i++) {
        if (linkDepth) protectedText.push({ start: text.length, end: text.length + 1 });
        text += decoded[i];
        offsets.push(range);
      }
    }
  };
  for (const tag of innerTags) {
    appendText(cursor, tag.start);
    if (tag.name === "a" || tag.name === "cite" || tag.name === "sup" || tag.name === "abbr") linkDepth += tag.closing ? -1 : 1;
    if (tag.name === "br") {
      text += " ";
      offsets.push({ start: tag.start, end: tag.end });
    }
    cursor = tag.end;
  }
  appendText(cursor, bodyEnd);

  const ranges = caveatRanges(text).filter(range =>
    !protectedText.some(protectedRange => protectedRange.start < range.end && protectedRange.end > range.start),
  );
  if (!ranges.length) return [];
  const keptText = text.split("").filter((_, index) => !ranges.some(range => index >= range.start && index < range.end)).join("").trim();
  // Never delete a link, citation or image even in an otherwise pure caveat block.
  const hasPreservedMarkup = innerTags.some(tag => /^(?:a|cite|sup|abbr|img)$/.test(tag.name));
  if (!keptText && preserveWholeBlock) return [];
  if (!keptText && !hasPreservedMarkup) return [{ start: opening.start, end: closing.end }];

  const deletions: Range[] = [];
  for (const range of ranges) {
    for (let index = range.start; index < range.end; index++) deletions.push(offsets[index]);
  }
  // Remove only formatting wrappers made empty by these deletions; do not touch
  // pre-existing empty markup or any other attributes/links/images.
  const stack: Tag[] = [];
  for (const tag of innerTags) {
    if (VOID_TAGS.has(tag.name) || /\/\s*>$/.test(tag.raw)) continue;
    if (!tag.closing) { stack.push(tag); continue; }
    const open = stack.pop();
    if (!open || /^(?:a|cite|sup|abbr)$/.test(tag.name)) continue;
    const inside = offsets.map((offset, index) => ({ offset, index })).filter(item => item.offset.start >= open.end && item.offset.end <= tag.start);
    if (inside.length && inside.every(item => ranges.some(range => item.index >= range.start && item.index < range.end))) {
      deletions.push({ start: open.start, end: open.end }, { start: tag.start, end: tag.end });
    }
  }
  return deletions;
}

/**
 * Display-only, deletion-only cleanup of known p/li caveats. This is not an HTML
 * sanitizer, database migration, or claim audit. Unknown phrasing, malformed HTML,
 * large input, headings, code, links/citations and setup instructions stay intact.
 */
export function removeBlogDisplayDisclaimers(html: string, slugOrPath: string): string {
  if (!html || html.length > MAX_HTML_LENGTH || isProtectedDisclaimerPath(slugOrPath)) return html;
  const tags = tagsIn(html);
  if (tags.length > MAX_TAGS) return html;
  const stack: Frame[] = [];
  const blocks: Array<{ opening: Tag; closing: Tag; inDetails: boolean }> = [];
  for (const tag of tags) {
    if (tag.name === "!comment") continue;
    if (tag.closing) {
      const frame = stack.pop();
      // Fail closed rather than repair malformed or implicitly closed HTML.
      if (!frame || frame.tag.name !== tag.name) return html;
      if ((tag.name === "p" || tag.name === "li") && !frame.protected) blocks.push({ opening: frame.tag, closing: tag, inDetails: frame.inDetails });
    } else if (!VOID_TAGS.has(tag.name) && !/\/\s*>$/.test(tag.raw)) {
      stack.push({ tag, protected: !!stack.at(-1)?.protected || PROTECTED_TAGS.has(tag.name) || protectedAttributes(tag.raw), inDetails: tag.name === "details" || !!stack.at(-1)?.inDetails });
    }
  }
  if (stack.length) return html;
  const ranges = blocks.flatMap(block => deleteFromBlock(html, block.opening, block.closing, tags, block.inDetails))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: Range[] = [];
  for (const range of ranges) {
    const previous = merged.at(-1);
    if (previous && range.start <= previous.end) previous.end = Math.max(previous.end, range.end);
    else merged.push({ ...range });
  }
  let result = "";
  let cursor = 0;
  for (const range of merged) {
    result += html.slice(cursor, range.start);
    cursor = range.end;
  }
  return result + html.slice(cursor);
}

export function blogDisplayWordCount(html: string): number {
  return html.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
}
