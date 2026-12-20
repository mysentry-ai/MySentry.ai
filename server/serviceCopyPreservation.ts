import manifest from './serviceCopyChanges.json';
import { normalizeFamilyValueCopy } from './familyValueCopyPreservation';

type CopyPair = { before: string; after: string; occurrences: number };
export const SERVICE_COPY_BASELINE = manifest.baseline;
export const SERVICE_COPY_FILES = manifest.files as Record<string, CopyPair[]>;

/** Test-only exact editorial allowlist. Unknown copy, structure and behavior remain protected. */
export function normalizeServiceCopy(file: string, source: string): string {
  return (SERVICE_COPY_FILES[file] ?? []).reduce((current, pair) => {
    const count = current.split(pair.after).length - 1;
    if (count > pair.occurrences) throw new Error('Duplicated approved service copy');
    return current.split(pair.after).join(pair.before);
  }, normalizeFamilyValueCopy(file, source));
}

export function normalizeHomepageServiceCopy(source: string): string {
  return normalizeServiceCopy('client/public/mysentry-homepage-v17.html', source);
}
