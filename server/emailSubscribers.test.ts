import { readFileSync } from "node:fs";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { blogRouter } from "./routers/blogRouter";
import { getNewsletterSubscriberPage, deleteNewsletterSubscription } from "./db";

vi.mock("./db", async original => ({ ...await original<typeof import("./db")>(), getNewsletterSubscriberPage: vi.fn(), deleteNewsletterSubscription: vi.fn() }));
const source = readFileSync(new URL("./routers/blogRouter.ts", import.meta.url), "utf8");
const credentials = { username: source.match(/const ADMIN_USERNAME = "([^"]+)"/)![1], password: source.match(/const ADMIN_PASSWORD = "([^"]+)"/)![1] };
const setHeader = vi.fn();
const caller = (token?: string) => blogRouter.createCaller({ req: { headers: token ? { "x-blog-admin-token": token } : {} }, res: { setHeader }, user: null } as any);
async function admin() { const { token } = await caller().adminLogin(credentials); return caller(token); }

beforeEach(() => vi.clearAllMocks());
describe("existing admin subscriber list", () => {
  it("does not expose subscribers to unauthenticated visitors", async () => {
    await expect(caller().subscribers.list({ page: 1, search: "" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(getNewsletterSubscriberPage).not.toHaveBeenCalled();
  });
  it("rejects a forged admin token", async () => {
    await expect(caller("not-a-session").subscribers.list({ page: 1, search: "" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("uses the existing list with pagination and search, and disables caching", async () => {
    const data = { rows: [], total: 0, page: 2, pageSize: 50 };
    vi.mocked(getNewsletterSubscriberPage).mockResolvedValue(data);
    expect(await (await admin()).subscribers.list({ page: 2, search: " test@mysentry.ai " })).toEqual(data);
    expect(getNewsletterSubscriberPage).toHaveBeenCalledWith(2, "test@mysentry.ai");
    expect(setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
  });
  it("does not allow anonymous deletion", async () => {
    await expect(caller().subscribers.delete({ id: 7 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(deleteNewsletterSubscription).not.toHaveBeenCalled();
  });
  it("allows the existing admin to delete exactly the selected record", async () => {
    vi.mocked(deleteNewsletterSubscription).mockResolvedValue({ success: true });
    expect(await (await admin()).subscribers.delete({ id: 7 })).toEqual({ success: true });
    expect(deleteNewsletterSubscription).toHaveBeenCalledWith(7);
  });
  it("validates page, search and deletion inputs before storage operations", async () => {
    const c = await admin();
    await expect(c.subscribers.list({ page: 0, search: "" })).rejects.toThrow();
    await expect(c.subscribers.list({ page: 1, search: "x".repeat(321) })).rejects.toThrow();
    await expect(c.subscribers.delete({ id: 0 })).rejects.toThrow();
    expect(deleteNewsletterSubscription).not.toHaveBeenCalled();
    expect(getNewsletterSubscriberPage).not.toHaveBeenCalled();
  });
  it("uses the existing admin panel route and asks before deletion", () => {
    const layout = readFileSync(new URL("../client/src/pages/admin/AdminLayout.tsx", import.meta.url), "utf8");
    const ui = readFileSync(new URL("../client/src/pages/admin/SubscriberList.tsx", import.meta.url), "utf8");
    expect(layout).toContain("~/admin/blog/subscribers");
    expect(ui).toContain("window.confirm(");
    expect(ui).toContain("Export this page");
  });
});
