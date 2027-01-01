import { describe, expect, it, vi } from "vitest";
import { MySqlDialect } from "drizzle-orm/mysql-core";
import { ensureDownloadActivityUtmSchema } from "./downloadActivitySchema";

function database(results: unknown[]) {
  const queries: string[] = [];
  const execute = vi.fn(async (query: any) => {
    queries.push(new MySqlDialect().sqlToQuery(query).sql);
    const result = results.shift();
    if (result instanceof Error) throw result;
    return result;
  });
  return { db: { execute } as any, execute, queries };
}
const all = [[{ name: "utmSource" }, { name: "utmMedium" }, { name: "utmCampaign" }], []];

describe("approved download table campaign upgrade", () => {
  it("skips all DDL when columns exist and caches readiness per connection", async () => {
    const b = database([all]);
    await ensureDownloadActivityUtmSchema(b.db); await ensureDownloadActivityUtmSchema(b.db);
    expect(b.execute).toHaveBeenCalledOnce(); expect(b.queries[0]).toContain("TABLE_SCHEMA = DATABASE()");
    expect(b.queries[0]).not.toContain("ALTER");
  });
  it("adds just the three nullable UTF-8 campaign columns in one statement", async () => {
    const b = database([[[], []], [{}, []]]);
    await ensureDownloadActivityUtmSchema(b.db);
    expect(b.execute).toHaveBeenCalledTimes(2);
    expect(b.queries[1]).toBe("ALTER TABLE `download_activity_events` ADD COLUMN `utmSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL, ADD COLUMN `utmMedium` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL, ADD COLUMN `utmCampaign` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL");
    expect(b.queries.join(" ")).not.toMatch(/DROP|DELETE|TRUNCATE|INSERT|UPDATE|PRIMARY KEY|ADD INDEX/);
  });
  it("supports partial schema upgrades without re-adding existing columns", async () => {
    const b = database([[[{ name: "utmSource" }], []], [{}, []]]);
    await ensureDownloadActivityUtmSchema(b.db);
    expect(b.queries[1]).not.toContain("`utmSource`"); expect(b.queries[1]).toContain("`utmMedium`"); expect(b.queries[1]).toContain("`utmCampaign`");
  });
  it("shares a single pending upgrade across simultaneous requests", async () => {
    const b = database([[[], []], [{}, []]]);
    await Promise.all(Array.from({ length: 16 }, () => ensureDownloadActivityUtmSchema(b.db)));
    expect(b.execute).toHaveBeenCalledTimes(2);
  });
  it("accepts another AWS process's duplicate-column race only after verifying complete schema", async () => {
    const duplicate = Object.assign(new Error("Duplicate column"), { errno: 1060 });
    const b = database([[[], []], duplicate, all]);
    await expect(ensureDownloadActivityUtmSchema(b.db)).resolves.toBeUndefined();
    expect(b.execute).toHaveBeenCalledTimes(3);
  });
  it("does not hide an incomplete duplicate-column upgrade", async () => {
    const duplicate = Object.assign(new Error("Duplicate column"), { errno: 1060 });
    const b = database([[[], []], duplicate, [[{ name: "utmSource" }], []]]);
    await expect(ensureDownloadActivityUtmSchema(b.db)).rejects.toBe(duplicate);
  });
  it("retries readiness after an actual failure rather than caching false success", async () => {
    const error = Object.assign(new Error("Permission denied"), { errno: 1142 });
    const b = database([[[], []], error, all]);
    await expect(ensureDownloadActivityUtmSchema(b.db)).rejects.toBe(error);
    await expect(ensureDownloadActivityUtmSchema(b.db)).resolves.toBeUndefined();
    expect(b.execute).toHaveBeenCalledTimes(3);
  });
});
