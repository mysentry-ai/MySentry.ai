import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { normalizeServiceCopy } from "./serviceCopyPreservation";
import { describe, expect, it } from "vitest";
import { HOMEPAGE_DOCUMENT_COPY, normalizeHomepageDocumentCopy } from "./homepageResiliencePreservation";

const baseline = "98c31eb202de19c7bc7c23c1face35700e9a8acd";
const prior = (file: string) => execFileSync("git", ["show", `${baseline}:${file}`], { encoding: "utf8" });
const current = (file: string) => readFileSync(file, "utf8");
const fields = /\b(answer|change|endResult): "[^"\n]*"/g;
const normalizeFields = (source: string) => source.replace(fields, '$1: "APPROVED_SUPPORTING_TEXT_SLOT"');

describe("compatible shared employer text and historical homepage guards", () => {
  it("changes only the 33 existing industry answer, plan, and outcome fields", () => {
    const file = "client/src/data/industries.ts";
    const after = current(file);
    expect(after.match(/id: "/g)).toHaveLength(11);
    expect(after.match(fields)).toHaveLength(33);
    expect(normalizeFields(after)).toBe(normalizeFields(prior(file)));
    expect(after.match(/problems: \[/g)).toHaveLength(11);
    expect(after).toContain("When the service is available and activated for the configured setup, 24/7 professional monitoring agents review permitted alert context and coordinate next steps.");
    expect(after).toContain("weak or missing connectivity");
    expect(after).not.toMatch(/zero unassisted incidents|response in seconds|automatically dispatch|precise indoor location|directly to police|guaranteed protection/i);
  });

  it("changes only the modal supporting paragraph, not its headline, form, tracking, handlers or classes", () => {
    const file = "client/src/components/EmployerDemoModal.tsx";
    const before = "Detect near-falls, falls, crashes, and abnormal Health Vitals, then escalate fast with live location and incident data.";
    const after = "Review supported alerts, permitted context, and eligible monitoring. Device, plan, permissions, and connectivity limits apply.";
    const source = normalizeServiceCopy(file, current(file));
    expect(source.split(after)).toHaveLength(2);
    expect(source.replace(after, before)).toBe(prior(file));
    expect(source).toContain("24/7 monitored safety and health for your workforce.");
    expect(source).toContain("demoMutation.mutate({");
  });

  it("reverses only the seven exact owner-approved homepage text pairs", () => {
    const source = current("client/public/mysentry-homepage-v17.html");
    expect(HOMEPAGE_DOCUMENT_COPY).toHaveLength(7);
    expect(normalizeHomepageDocumentCopy(source)).toBe(prior("client/public/mysentry-homepage-v17.html"));
    expect(source).toContain("<span>Never Face an</span>");
    const unknown = source.replace("<span>Never Face an</span>", "<span>UNAPPROVED HERO CHANGE</span>");
    expect(() => normalizeHomepageDocumentCopy(unknown)).toThrow("Unapproved family-value source in client/public/mysentry-homepage-v17.html");
    const duplicated = source + HOMEPAGE_DOCUMENT_COPY[0][1];
    expect(() => normalizeHomepageDocumentCopy(duplicated)).toThrow("Unapproved family-value source in client/public/mysentry-homepage-v17.html");
  });
});
