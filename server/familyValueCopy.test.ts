import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { FAMILY_VALUE_BASELINE, FAMILY_VALUE_FILES, FAMILY_VALUE_PATCHES, normalizeFamilyValueCopy } from './familyValueCopyPreservation';
import { ROUTE_META } from '../shared/seo/route-meta';

const read = (file: string) => readFileSync(file, 'utf8');
const baseline = (file: string) => execFileSync('git', ['show', `${FAMILY_VALUE_BASELINE}:${file}`], { encoding: 'utf8' });
const files = Object.keys(FAMILY_VALUE_FILES);
const home = 'client/public/mysentry-homepage-v17.html';
const sha = (source: string | Buffer) => createHash('sha256').update(source).digest('hex');
function nonCopyContract(source: string, file: string) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const keys = new Set(['className', 'style', 'href', 'src', 'srcSet', 'sizes', 'width', 'height', 'heroImage', 'heroImageAlt', 'canonical', 'initial', 'animate', 'whileInView', 'transition', 'viewport', 'exit', 'id', 'path', 'slug', 'noindex', 'robots', 'url', 'image']);
  const result: string[] = [];
  function visit(node: ts.Node) {
    result.push(String(node.kind));
    if (ts.isJsxAttribute(node) && keys.has(node.name.getText(tree))) result.push(node.getText(tree));
    if (ts.isPropertyAssignment(node) && keys.has(node.name.getText(tree))) result.push(node.getText(tree));
    if (ts.isIdentifier(node) || ts.isNumericLiteral(node)) result.push(node.getText(tree));
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return result;
}

describe('owner-requested family service value, text only', () => {
  it.each(files)('reconstructs every baseline byte of %s through exact approved patches', file => {
    const source = read(file);
    expect(normalizeFamilyValueCopy(file, source)).toBe(baseline(file));
    for (const patch of FAMILY_VALUE_PATCHES[file]) {
      expect(source.slice(patch.start, patch.end)).toBe(patch.after);
      expect(patch.after).not.toBe(patch.before);
      expect(patch.after).not.toMatch(/\b(can|eligible)\b|[\u2013\u2014]/i);
    }
  });

  it.each(files.filter(file => file !== home))('preserves actual non-copy structure, identifiers, numbers and visual/route properties in %s', file => {
    expect(nonCopyContract(read(file), file)).toEqual(nonCopyContract(baseline(file), file));
  });

  it('keeps the homepage headline, tags, attributes, scripts, styles, assets and links exact', () => {
    const source = read(home), prior = baseline(home);
    expect(source.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g)).toEqual(prior.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g));
    expect(source.match(/<[^>]*>/g)).toEqual(prior.match(/<[^>]*>/g));
    expect(source.match(/<(script|style)\b[\s\S]*?<\/\1>/g)).toEqual(prior.match(/<(script|style)\b[\s\S]*?<\/\1>/g));
    expect(source).toContain('<h1><span>Never Face an</span><br/><em>Emergency Alone.</em></h1>');
  });

  it('actually explains the family service below the hero and all requested audiences/devices in the existing intro', () => {
    const source = read(home);
    const hero = source.match(/<section[^>]*id="home"[\s\S]*?<\/section>/)?.[0] ?? '';
    const intro = source.match(/<section[^>]*id="intro"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(hero).toContain("MySentry is your family's personal safety and health-awareness service.");
    expect(hero).toContain('24/7 professional monitoring');
    expect(hero).toContain('Supported alerts and check-ins help connect your chosen people through your configured safety setup.');
    expect(hero).toContain("Detection, delivery and emergency response aren't guaranteed.");
    expect(intro).toContain('When your child heads out or an older parent lives independently');
    expect(intro).toContain('individuals, parents, children and relatives');
    for (const device of ['Apple Watch', 'Samsung Galaxy Watch', 'Ring', 'Ikarya Watch: Coming Soon']) expect(intro).toContain(device);
    expect(source).not.toContain('Ikaria coming soon');
    expect(source).toContain('Device detection and alert delivery are not guaranteed.');
    expect(source).toContain('Dispatch and arrival are not guaranteed.');
    expect(source).toContain('After verification, emergency escalation follows the applicable response process.');
  });

  it('contains no subscription entitlement for monitoring in revised copy patches', () => {
    const forbidden = /monitoring[^.]{0,110}(included in (?:your|the) plan|enabled in your plan|requires inclusion in your plan)|(?:with|when) monitoring in your plan/i;
    for (const patches of Object.values(FAMILY_VALUE_PATCHES)) for (const patch of patches) expect(patch.after).not.toMatch(forbidden);
  });

  it('preserves metadata titles, route keys and canonical/noindex governance', () => {
    const before = baseline('shared/seo/route-meta.ts');
    const titles = [...before.matchAll(/  "([^"\n]+)": \{\n    title: "([^"\n]*)"/g)];
    expect(Object.keys(ROUTE_META)).toEqual(titles.map(match => match[1]));
    for (const [, route, title] of titles) expect(ROUTE_META[route].title).toBe(title);
    expect(normalizeFamilyValueCopy('shared/seo/route-meta.ts', read('shared/seo/route-meta.ts'))).toBe(before);
  });

  it.each(['Dockerfile', 'package.json', 'pnpm-lock.yaml', 'client/src/App.tsx', 'client/src/index.css', 'client/src/pages/Privacy.tsx', 'client/src/pages/Terms.tsx', 'client/src/pages/SmsConsent.tsx', 'client/src/pages/AccountDeletion.tsx', 'client/src/pages/integrations/OuraRingIntegration.tsx', 'shared/seo/exact-ring-press-release.ts', 'drizzle/schema.ts'])('keeps protected %s byte-identical', file => {
    expect(sha(readFileSync(file))).toBe(sha(execFileSync('git', ['show', `${FAMILY_VALUE_BASELINE}:${file}`])));
  });

  it('rejects unknown copy, design and duplicate mutations instead of silently normalizing them', () => {
    const source = read(home);
    for (const mutation of [source.replace('Never Face an', 'UNAPPROVED HERO'), source.replace('class="hero"', 'class="hero changed"'), source + FAMILY_VALUE_PATCHES[home][0].after]) {
      expect(() => normalizeFamilyValueCopy(home, mutation)).toThrow('Unapproved family-value source');
    }
  });
});
