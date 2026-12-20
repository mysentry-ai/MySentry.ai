import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { SERVICE_COPY_BASELINE, SERVICE_COPY_FILES, normalizeServiceCopy } from './serviceCopyPreservation';
import { normalizeFamilyValueCopy } from './familyValueCopyPreservation';
import { ROUTE_META } from '../shared/seo/route-meta';

const read = (file: string) => readFileSync(file, 'utf8');
const prior = (file: string) => execFileSync('git', ['show', `${SERVICE_COPY_BASELINE}:${file}`], { encoding: 'utf8' });
const files = Object.keys(SERVICE_COPY_FILES);
const homePath = 'client/public/mysentry-homepage-v17.html';
const banned = /\b(can|eligible)\b/i;
function designContract(source: string, path: string) {
  const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const keys = new Set(['className', 'style', 'href', 'src', 'srcSet', 'sizes', 'width', 'height', 'heroImage', 'canonical', 'initial', 'animate', 'whileInView', 'transition', 'viewport', 'exit']);
  const values: string[] = [];
  function visit(node: ts.Node) {
    if (ts.isJsxAttribute(node) && keys.has(node.name.getText(tree))) values.push(node.getText(tree));
    if (ts.isPropertyAssignment(node) && keys.has(node.name.getText(tree))) values.push(node.getText(tree));
    if (ts.isIdentifier(node) || ts.isNumericLiteral(node)) values.push(`${node.kind}:${node.getText(tree)}`);
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return values;
}

describe('owner-approved connected service wording', () => {
  it.each(files)('restores every unrelated byte in %s through exact approved pairs only', file => {
    const source = read(file);
    expect(normalizeServiceCopy(file, source)).toBe(prior(file));
    const historicalSource = normalizeFamilyValueCopy(file, source);
    for (const pair of SERVICE_COPY_FILES[file]) {
      expect(historicalSource.split(pair.after).length - 1).toBe(pair.occurrences);
      expect(pair.after).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it.each(files.filter(file => file !== homePath))('contains no banned standalone wording in %s', file => {
    expect(read(file)).not.toMatch(banned);
  });

  it('contains no banned wording in the homepage public markup, including navigation and FAQs', () => {
    const markup = read(homePath).replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<style\b[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
    expect(markup).not.toMatch(banned);
    expect(markup).toContain("MySentry is your family's personal safety and health-awareness service.");
    expect(markup).toContain('Supported alerts and check-ins help connect your chosen people through your configured safety setup.');
    expect(markup).toContain('With 24/7 professional monitoring active, agents review permitted details.');
    expect(markup).toContain('Device detection and alert delivery are not guaranteed.');
    expect(markup).toContain('emergency escalation follows the applicable response process.');
    expect(markup).toContain('<h1><span>Never Face an</span><br/><em>Emergency Alone.</em></h1>');
  });

  it.each(files.filter(file => file.endsWith('.tsx')))('keeps media, styles, motion, destinations and identifiers in %s unchanged', file => {
    expect(designContract(read(file), file)).toEqual(designContract(prior(file), file));
  });

  it('preserves homepage style and script bytes and every tag except the one video aria-label wording change', () => {
    const before = prior(homePath), after = read(homePath);
    const scriptsAndStyles = (s: string) => s.match(/<(script|style)\b[\s\S]*?<\/\1>/g);
    expect(scriptsAndStyles(after)).toEqual(scriptsAndStyles(before));
    const tags = (s: string) => s.replace(/Play MySentry (product|service) overview video/g, 'Play MySentry overview video').match(/<[^>]*>/g);
    expect(tags(after)).toEqual(tags(before));
  });

  it('keeps all metadata route keys and every title except the separately approved video title', () => {
    const before = prior('shared/seo/route-meta.ts');
    const titles = [...before.matchAll(/  "([^"\n]+)": \{\n    title: "([^"\n]*)"/g)];
    expect(Object.keys(ROUTE_META)).toEqual(titles.map(match => match[1]));
    for (const [,route,title] of titles) {
      expect(ROUTE_META[route].title).toBe(route === '/features/live-video-response' ? 'Video Context During Supported Alerts' : title);
    }
  });

  it('allows exactly the three approved headline changes and keeps native source links', () => {
    const comparison = read('client/src/pages/compare/WearableSafetyComparison.tsx');
    expect(comparison).toContain('Your Apple Watch detects some falls. Who helps coordinate what happens next?');
    expect(comparison).toContain('Your Galaxy Watch has SOS. Who keeps the whole safety plan connected?');
    expect(comparison).toContain('https://support.apple.com/en-us/108896');
    expect(comparison).toContain('Dispatch and arrival are not guaranteed.');
    expect(comparison).toContain('mixed-device family use does not mean every watch-phone pairing works');
  });

  it('rejects unknown copy changes, unknown design changes and duplicated approved text', () => {
    const source = read(homePath);
    const unapprovedSource = `Unapproved family-value source in ${homePath}`;
    expect(() => normalizeServiceCopy(homePath, source.replace('Never Face an', 'UNAPPROVED HERO'))).toThrow(unapprovedSource);
    expect(() => normalizeServiceCopy(homePath, source.replace('class="hero"', 'class="hero changed"'))).toThrow(unapprovedSource);
    expect(() => normalizeServiceCopy(homePath, source + SERVICE_COPY_FILES[homePath][0].after)).toThrow(unapprovedSource);
  });
});
