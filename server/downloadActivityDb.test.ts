import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MySqlDialect } from "drizzle-orm/mysql-core";
import { getTableConfig } from "drizzle-orm/mysql-core";
import { getDb } from "./db";
import { downloadActivityEvents } from "../drizzle/schema";
import { DOWNLOAD_ACTIVITY_DAY_MS, type DownloadActivityEvent } from "../shared/download-activity";
import { recordDownloadActivity, getDownloadActivitySummary } from "./downloadActivityDb";

// No real DB transport exists in this suite. Exercise the actual repo helper,
// replacing only the shared getDb dependency. Production guard is not mocked.
vi.mock("./db", () => ({ getDb: vi.fn() }));
// Schema provisioning is exercised separately without any database transport.
vi.mock("./downloadActivitySchema", () => ({ ensureDownloadActivityUtmSchema: vi.fn() }));
const approvedUrl = "mysql://test:placeholder@db.dentasmart.ai/manus-mysentry";
const packet = {
  kind: "arrival" as const,
  visitId: "d0879d3b-50f0-4d13-9705-c9f29e1ddcb2",
  platform: "ios" as const,
  autoStore: "ios" as const,
};
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("DATABASE_URL", approvedUrl);
  vi.spyOn(Date, "now").mockReturnValue(1770000000000);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
function memoryAdapter() {
  const rows = new Map<string, DownloadActivityEvent>();
  const duplicate = vi.fn(async (events: DownloadActivityEvent[], options: any) => {
    const setSql = new MySqlDialect().sqlToQuery(options.set.visitId);
    expect(setSql.sql).toBe("`download_activity_events`.`visitId`");
    expect(Object.keys(options.set)).toEqual(["visitId"]);
    for (const event of events) {
      const key = `${event.visitId}/${event.eventType}/${event.store}`;
      if (!rows.has(key)) rows.set(key, { ...event });
    }
  });
  const insert = vi.fn((table: unknown) => {
    expect(table).toBe(downloadActivityEvents);
    return { values: (events: DownloadActivityEvent[]) => ({
      onDuplicateKeyUpdate: (options: any) => duplicate(events, options),
    }) };
  });
  const transaction = vi.fn(async (callback: any) => callback({ insert }));
  vi.mocked(getDb).mockResolvedValue({ transaction } as unknown as NonNullable<Awaited<ReturnType<typeof getDb>>>);
  return { rows, duplicate, transaction };
}
describe("actual download storage helper, isolated from all databases", () => {
  it.each([
    undefined,
    "mysql://test:placeholder@localhost:13316/manus-mysentry",
    "mysql://test:placeholder@db.dentasmart.ai/other",
    "mysql://test:placeholder@gateway06.us-east-1.prod.aws.tidbcloud.com/5pk35fzRuLVvrjtZdt4C3R",
  ])("fails closed for %s before invoking the shared getDb", async url => {
    vi.stubEnv("DATABASE_URL", url);
    await expect(recordDownloadActivity(packet)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    await expect(getDownloadActivitySummary(7)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(getDb).not.toHaveBeenCalled();
  });
  it("reports unavailable if the approved shared getDb is absent", async () => {
    vi.mocked(getDb).mockResolvedValue(null);
    await expect(recordDownloadActivity(packet)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(getDb).toHaveBeenCalledOnce();
  });
  it("deduplicates arrival/redirect/click keys in a transaction without replacing first receipt time", async () => {
    const db = memoryAdapter();
    await recordDownloadActivity(packet);
    vi.spyOn(Date, "now").mockReturnValue(1770000001000);
    await recordDownloadActivity(packet);
    const click = { kind: "store_click" as const, visitId: packet.visitId, platform: packet.platform, store: "ios" as const };
    await recordDownloadActivity(click);
    await recordDownloadActivity(click);
    await recordDownloadActivity({ ...click, store: "ring" });
    expect(db.rows.size).toBe(4);
    expect([...db.rows.values()].map(event => [event.eventType, event.store])).toEqual([
      ["visit", "none"], ["auto_redirect", "ios"], ["store_click", "ios"], ["store_click", "ring"],
    ]);
    expect(db.rows.get(`${packet.visitId}/visit/none`)?.receivedAt).toBe(1770000000000);
    expect(db.rows.get(`${packet.visitId}/auto_redirect/ios`)?.receivedAt).toBe(1770000000000);
    expect(db.transaction).toHaveBeenCalledTimes(5);
    expect(db.duplicate).toHaveBeenCalledTimes(5);
    // The DB, not just the adapter/client, enforces exactly these key columns.
    const config = getTableConfig(downloadActivityEvents);
    expect(config.primaryKeys[0].columns.map(column => column.name)).toEqual(["visitId", "eventType", "store"]);
    expect(config.columns.map(column => column.name)).toEqual(["visitId", "eventType", "platform", "store", "receivedAt", "utmSource", "utmMedium", "utmCampaign"]);
    expect([...db.rows.values()].every(row => row.utmSource === null && row.utmMedium === null && row.utmCampaign === null)).toBe(true);
  });
  it("allows repeat activity with a fresh navigation ID", async () => {
    const db = memoryAdapter();
    await recordDownloadActivity(packet);
    await recordDownloadActivity({ ...packet, visitId: "f0879d3b-50f0-4d13-9705-c9f29e1ddcb2" });
    expect(db.rows.size).toBe(4);
  });
  it("normalizes numeric aggregates and fills missing UTC days and stores", async () => {
    const now = Date.now();
    const day = Math.floor(now / DOWNLOAD_ACTIVITY_DAY_MS) * DOWNLOAD_ACTIVITY_DAY_MS;
    const results = [
      [{ visits: "12", startedAt: String(day - 10 * DOWNLOAD_ACTIVITY_DAY_MS) }],
      [{ visits: "3", redirects: "1", clicks: "2" }],
      [{ platform: "ios", visits: "3" }],
      [{ store: "ios", redirects: "1", clicks: "2" }],
      [{ day: String(day), visits: "3", redirects: "1", clicks: "2" }],
      [{ utmSource: null, utmMedium: null, utmCampaign: null, visits: "3", redirects: "1", clicks: "2" }],
    ];
    let index = 0;
    const select = vi.fn(() => {
      const rows = results[index++];
      const query: any = {
        from: () => query, where: () => query, groupBy: () => query, orderBy: () => query,
        then: (resolve: any, reject: any) => Promise.resolve(rows).then(resolve, reject),
      };
      return query;
    });
    vi.mocked(getDb).mockResolvedValue({ select } as unknown as NonNullable<Awaited<ReturnType<typeof getDb>>>);
    const report = await getDownloadActivitySummary(7);
    expect(report).toMatchObject({ allTimeVisits: 12, visits: 3, redirectAttempts: 1, storeClicks: 2, days: 7 });
    expect(report.daily).toHaveLength(7);
    expect(report.daily[0]).toEqual({ day: day - 6 * DOWNLOAD_ACTIVITY_DAY_MS, visits: 0, redirectAttempts: 0, clicks: 0 });
    expect(report.daily[6]).toEqual({ day, visits: 3, redirectAttempts: 1, clicks: 2 });
    expect(report.platforms).toEqual([{ platform: "ios", visits: 3 }, { platform: "android", visits: 0 }, { platform: "other", visits: 0 }]);
    expect(report.stores[2]).toEqual({ store: "ring", redirectAttempts: 0, clicks: 0 });
    expect(report.attribution.sources).toEqual([{ value: null, visits: 3, redirectAttempts: 1, clicks: 2 }]);
    expect(select).toHaveBeenCalledTimes(6);
  });
});

describe("campaign grouping preserves existing download counters", () => {
  async function reportFor(combinations: any[]) {
    const now = Date.now();
    const day = Math.floor(now / DOWNLOAD_ACTIVITY_DAY_MS) * DOWNLOAD_ACTIVITY_DAY_MS;
    const total = (key: string) => combinations.reduce((sum, row) => sum + Number(row[key]), 0);
    const totals = { visits: String(total("visits")), redirects: String(total("redirects")), clicks: String(total("clicks")) };
    const results = [
      [{ visits: "218", startedAt: String(day - 10 * DOWNLOAD_ACTIVITY_DAY_MS) }],
      [totals], [{ platform: "ios", visits: totals.visits }],
      [{ store: "ios", redirects: totals.redirects, clicks: totals.clicks }],
      [{ day: String(day), ...totals }], combinations,
    ];
    const filters: any[] = []; const groups: any[][] = [];
    let index = 0;
    const select = vi.fn(() => {
      const rows = results[index++];
      const query: any = {
        from: () => query,
        where: (filter: any) => { filters.push(new MySqlDialect().sqlToQuery(filter)); return query; },
        groupBy: (...fields: any[]) => { groups.push(fields); return query; },
        orderBy: () => query,
        then: (resolve: any, reject: any) => Promise.resolve(rows).then(resolve, reject),
      };
      return query;
    });
    vi.mocked(getDb).mockResolvedValue({ select } as any);
    return { report: await getDownloadActivitySummary(30), select, filters, groups };
  }
  const rows = [
    { utmSource: "facebook", utmMedium: "paid social", utmCampaign: "January A", visits: "3", redirects: "1", clicks: "2" },
    { utmSource: "facebook", utmMedium: "email", utmCampaign: "January B", visits: "2", redirects: "1", clicks: "1" },
    { utmSource: null, utmMedium: null, utmCampaign: null, visits: "5", redirects: "2", clicks: "1" },
    { utmSource: "(not set)", utmMedium: null, utmCampaign: "January A", visits: "1", redirects: "0", clicks: "1" },
    { utmSource: "Facebook", utmMedium: "paid social", utmCampaign: "January A", visits: "2", redirects: "0", clicks: "1" },
    { utmSource: null, utmMedium: "qr", utmCampaign: "Partial", visits: "0", redirects: "0", clicks: "2" },
  ];
  it("reconciles all four campaign views with unchanged selected-period totals", async () => {
    const { report } = await reportFor(rows);
    for (const view of Object.values(report.attribution)) {
      expect(view.reduce((sum, row) => sum + row.visits, 0)).toBe(report.visits);
      expect(view.reduce((sum, row) => sum + row.redirectAttempts, 0)).toBe(report.redirectAttempts);
      expect(view.reduce((sum, row) => sum + row.clicks, 0)).toBe(report.storeClicks);
    }
    expect(report.allTimeVisits).toBe(218);
    expect(report.attribution.sources.find(row => row.value === "facebook")).toEqual({ value: "facebook", visits: 5, redirectAttempts: 2, clicks: 3 });
    expect(report.platforms[0].visits).toBe(report.visits);
    expect(report.stores[0]).toEqual({ store: "ios", redirectAttempts: report.redirectAttempts, clicks: report.storeClicks });
    expect(report.daily.reduce((sum, row) => sum + row.visits, 0)).toBe(report.visits);
  });
  it("keeps nulls, partial tags, literal missing labels and case variants distinct", async () => {
    const { report } = await reportFor(rows);
    expect(report.attribution.combinations).toHaveLength(rows.length);
    expect(report.attribution.sources.map(row => row.value)).toEqual(expect.arrayContaining([null, "(not set)", "Facebook", "facebook"]));
    expect(report.attribution.combinations.find(row => row.utmCampaign === "Partial")).toMatchObject({ utmSource: null, utmMedium: "qr", visits: 0, clicks: 2 });
  });
  it("uses exactly the same inclusive range and actual three grouping columns", async () => {
    const { report, filters, groups, select } = await reportFor(rows);
    expect(select).toHaveBeenCalledTimes(6);
    expect(filters).toHaveLength(5);
    for (const filter of filters) {
      expect(filter.params).toEqual([report.start, report.end]);
      expect(filter.sql).toContain(">= ?"); expect(filter.sql).toContain("<= ?");
    }
    expect(groups.at(-1).map(column => column.name)).toEqual(["utmSource", "utmMedium", "utmCampaign"]);
  });
  it("reports empty campaign views without inventing historical attribution", async () => {
    const { report } = await reportFor([]);
    expect(report.attribution).toEqual({ sources: [], mediums: [], campaigns: [], combinations: [] });
    expect(report.visits).toBe(0); expect(report.daily).toHaveLength(30);
  });
  it("does not collide combinations with delimiter-containing values", async () => {
    const combinations = [
      { utmSource: "a|b", utmMedium: "c", utmCampaign: null, visits: 1, redirects: 0, clicks: 0 },
      { utmSource: "a", utmMedium: "b|c", utmCampaign: null, visits: 1, redirects: 0, clicks: 0 },
    ];
    const { report } = await reportFor(combinations);
    expect(report.attribution.combinations).toHaveLength(2);
    expect(report.attribution.sources).toHaveLength(2);
  });
  it("preserves first receipt time and attribution on duplicate tagged packets", async () => {
    const db = memoryAdapter();
    const tagged = { ...packet, utmSource: "first", utmMedium: "qr", utmCampaign: "January" };
    await recordDownloadActivity(tagged);
    vi.spyOn(Date, "now").mockReturnValue(1770000001000);
    await recordDownloadActivity({ ...tagged, utmSource: "retry" });
    expect(db.rows.size).toBe(2);
    for (const row of db.rows.values()) expect(row).toMatchObject({ receivedAt: 1770000000000, utmSource: "first", utmMedium: "qr", utmCampaign: "January" });
  });
  it("preserves one tagged visit and one action per store when click delivery precedes arrival", async () => {
    const db = memoryAdapter();
    const tags = { utmSource: "partner", utmMedium: "qr", utmCampaign: "January" };
    const click = { kind: "store_click" as const, visitId: packet.visitId, platform: packet.platform, store: "ios" as const, ...tags };
    await recordDownloadActivity(click); await recordDownloadActivity({ ...packet, ...tags }); await recordDownloadActivity(click);
    expect(db.rows.size).toBe(3);
    expect(Array.from(db.rows.values()).map(row => row.eventType)).toEqual(["visit", "store_click", "auto_redirect"]);
    expect(Array.from(db.rows.values()).every(row => row.utmSource === tags.utmSource && row.utmMedium === tags.utmMedium && row.utmCampaign === tags.utmCampaign)).toBe(true);
  });
});
