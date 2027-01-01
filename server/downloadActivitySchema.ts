import { sql } from "drizzle-orm";
import type { getDb } from "./db";

type ActivityDb = NonNullable<Awaited<ReturnType<typeof getDb>>>;
const columns = ["utmSource", "utmMedium", "utmCampaign"] as const;
const ready = new WeakMap<ActivityDb, Promise<void>>();

async function existingColumns(db: ActivityDb): Promise<Set<string>> {
  const [rows] = await db.execute(sql`
    SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'download_activity_events'
      AND COLUMN_NAME IN ('utmSource', 'utmMedium', 'utmCampaign')
  `);
  return new Set((rows as unknown as { name: string }[]).map(row => row.name));
}

/** Called only after activityDb has verified the owner-approved connection.
 * The normal AWS rollout adds just the missing nullable campaign columns.
 * No table creation, legacy migrations, row rewrites, or key/index changes.
 */
export async function ensureDownloadActivityUtmSchema(db: ActivityDb): Promise<void> {
  let pending = ready.get(db);
  if (!pending) {
    pending = (async () => {
      const existing = await existingColumns(db);
      const missing = columns.filter(name => !existing.has(name));
      if (!missing.length) return;
      // Identifiers are from the fixed allowlist above, never request values.
      const additions = missing.map(name =>
        `ADD COLUMN \`${name}\` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL`
      ).join(", ");
      try {
        await db.execute(sql.raw(`ALTER TABLE \`download_activity_events\` ${additions}`));
      } catch (error) {
        // Two AWS processes can see the old schema concurrently. Accept only
        // the duplicate-column race, after verifying all three now exist.
        if (Number((error as { errno?: number }).errno) !== 1060) throw error;
        const current = await existingColumns(db);
        if (!columns.every(name => current.has(name))) throw error;
      }
    })();
    ready.set(db, pending);
  }
  try {
    await pending;
  } catch (error) {
    if (ready.get(db) === pending) ready.delete(db);
    throw error;
  }
}
