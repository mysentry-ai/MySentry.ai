import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const hooks = vi.hoisted(() => ({ values: [] as unknown[], cursor: 0 }));
vi.mock("react", async (original) => ({
  ...await original<typeof import("react")>(),
  useState: (initial: unknown) => {
    const i = hooks.cursor++;
    if (!(i in hooks.values)) hooks.values[i] = typeof initial === "function" ? initial() : initial;
    return [hooks.values[i], (next: unknown) => {
      hooks.values[i] = typeof next === "function" ? next(hooks.values[i]) : next;
    }];
  },
  useEffect: () => undefined,
}));
vi.mock("../client/src/components/Navbar", () => ({ default: () => null }));
vi.mock("../client/src/components/Footer", () => ({ default: () => null }));
vi.mock("../client/src/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/HeroSection", () => ({ default: () => null }));
import Contact from "../client/src/pages/Contact";
type Element = React.ReactElement<any>;
function nodes(n: React.ReactNode): Element[] {
  if (Array.isArray(n)) return n.flatMap(nodes);
  if (!React.isValidElement(n)) return [];
  return [n as Element, ...nodes((n as Element).props.children)];
}
function tree() { hooks.cursor = 0; return nodes(Contact()); }
function field(name: string) { return tree().find(e => ["input", "textarea"].includes(String(e.type)) && e.props.name === name)!; }
beforeEach(() => { hooks.values = []; hooks.cursor = 0; });
describe("weekly contact input purpose only", () => {
  it("identifies the sender's full name without changing the field contract", () => {
    const e = field("name");
    expect(e.props.autoComplete).toBe("name");
    expect([e.props.id, e.props.name, e.props.type, e.props.required, e.props.placeholder]).toEqual(["name", "name", "text", true, "Your Name"]);
  });
  it("identifies the sender's email without changing the field contract", () => {
    const e = field("email");
    expect(e.props.autoComplete).toBe("email");
    expect([e.props.id, e.props.name, e.props.type, e.props.required, e.props.placeholder]).toEqual(["email", "email", "email", true, "your@email.com"]);
  });
  it("leaves subject/message purposes and the mailto submission contract unchanged", () => {
    expect(field("subject").props.autoComplete).toBeUndefined();
    expect(field("message").props.autoComplete).toBeUndefined();
    const form = tree().find(e => e.type === "form")!;
    expect([form.props.action, form.props.method, form.props.encType]).toEqual(["mailto:support@MySentry.ai", "post", "text/plain"]);
    expect(tree().find(e => e.type === "button" && e.props.type === "submit")!.props.disabled).toBe(true);
  });
  it("preserves controlled edits without submitting or storing data", () => {
    field("name").props.onChange({ target: { name: "name", value: "Local Test" } });
    field("email").props.onChange({ target: { name: "email", value: "local@example.invalid" } });
    expect(field("name").props.value).toBe("Local Test");
    expect(field("email").props.value).toBe("local@example.invalid");
    hooks.cursor = 0;
    expect(renderToStaticMarkup(React.createElement(Contact))).toContain("local@example.invalid");
  });
  it("reverses exactly two attributes to the unchanged current GitHub-main source", () => {
    const baseline = execFileSync("git", ["show", "a324bdb510241371acafed3be048b467b389c95e:client/src/pages/Contact.tsx"], { encoding: "utf8" });
    const source = readFileSync("client/src/pages/Contact.tsx", "utf8");
    expect(source.replace(/^                        autoComplete="(?:name|email)"\n/gm, "")).toBe(baseline);
  });
});
