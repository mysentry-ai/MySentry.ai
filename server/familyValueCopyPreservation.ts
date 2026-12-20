import { createHash } from 'node:crypto';
import manifest from './familyValueCopyChanges.json';

type CopyPair = { before: string; after: string; occurrences: number };
type CopyPatch = { before: string; after: string; start: number; end: number };
export const FAMILY_VALUE_BASELINE = manifest.baseline;
export const FAMILY_VALUE_FILES = manifest.files as Record<string, CopyPair[]>;
export const FAMILY_VALUE_PATCHES = manifest.patches as Record<string, CopyPatch[]>;
const hashes = manifest.hashes as Record<string, { before: string; after: string }>;
const digest = (source: string) => createHash('sha256').update(source).digest('hex');

/** Test-only exact, hash-checked reversal of the new owner-requested text revision. */
export function normalizeFamilyValueCopy(file: string, source: string): string {
  const expected = hashes[file];
  if (!expected) return source;
  const actual = digest(source);
  if (actual === expected.before) return source;
  if (actual !== expected.after) throw new Error(`Unapproved family-value source in ${file}`);
  let restored = source;
  for (const patch of FAMILY_VALUE_PATCHES[file]) {
    if (restored.slice(patch.start, patch.end) !== patch.after) throw new Error(`Family-value patch mismatch in ${file}`);
    restored = restored.slice(0, patch.start) + patch.before + restored.slice(patch.end);
  }
  if (digest(restored) !== expected.before) throw new Error(`Family-value baseline mismatch in ${file}`);
  return restored;
}
