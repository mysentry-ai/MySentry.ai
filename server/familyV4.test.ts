import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import postcss from "postcss";
import { FAMILY_V4_HTML } from "../shared/family-v4";
import { ROUTE_META } from "../shared/seo/route-meta";
import { isNoindexPath } from "../shared/seo/indexability";
import { injectRoutePreloads } from "./routePreloads";
const read = (file: string) => fs.readFileSync(path.resolve(file), "utf8");

describe("Supplied Family V4 staging integration", () => {
  it("preserves eleven sections in supplied order, one H1 and eleven native FAQs", () => {
    expect([...FAMILY_V4_HTML.matchAll(/<section[^>]* id="([^"]+)"/g)].map(m => m[1])).toEqual(["hero", "daily", "benefits", "safety-check", "response", "everyday-extras", "health", "ring", "plans", "for-family", "getting-started"]);
    expect((FAMILY_V4_HTML.match(/<h1>/g) || [])).toHaveLength(1);
    expect(FAMILY_V4_HTML).toContain('<span class="hero-line">Know where they are.</span><em class="hero-line">Have backup.</em>');
    expect((FAMILY_V4_HTML.match(/<details>/g) || [])).toHaveLength(11);
    expect(FAMILY_V4_HTML).toContain('id="download"');
    expect(FAMILY_V4_HTML).toContain('href="#family-main"');
    expect(FAMILY_V4_HTML).not.toContain('<main');
  });
  it("preserves the two explicitly approved visible punctuation repairs", () => {
    expect(FAMILY_V4_HTML).toContain('For older kids with their own phones, teen drivers and busy parents. Stay connected through every part of the day.');
    expect(FAMILY_V4_HTML).toContain('Give everyone a way to ask for help, or have an alert start when they can’t respond.');
  });
  it("uses exactly ten unique content-hashed original local WebPs across sixteen placements", () => {
    const placements = [...FAMILY_V4_HTML.matchAll(/<img\b[^>]*src="(\/[^"]+\.webp)"[^>]*>/g)];
    expect(placements).toHaveLength(16);
    const files = [...new Set(placements.map(m => m[1]))];
    expect(files).toHaveLength(10);
    for (const file of files) {
      const data=fs.readFileSync(path.resolve('client/public'+file));
      expect(path.basename(file)).toContain(createHash('sha256').update(data).digest('hex').slice(0,8));
    }
    for (const [tag] of placements) { expect(tag).toMatch(/\bwidth="\d+"/); expect(tag).toMatch(/\bheight="\d+"/); }
    expect(FAMILY_V4_HTML).not.toContain('data:image');
  });
  it("keeps supplied store/legal/contact destinations and a manual scenario rail", () => {
    for (const href of ['https://apps.apple.com/us/app/mysentry-safety-health/id6740518837','https://play.google.com/store/apps/details?id=com.eagleeye.mysentry','https://ring.com/appstore/mysentry?q=mysen','https://mysentry.ai/contact','https://mysentry.ai/privacy','https://mysentry.ai/terms']) expect(FAMILY_V4_HTML).toContain('href="'+href+'"');
    expect(FAMILY_V4_HTML).toContain('id="daily-count">1 of 3');
    expect((FAMILY_V4_HTML.match(/data-daily-dir=/g)||[])).toHaveLength(2);
  });
  it("retains actual native SVG response, MeetSafe, GPS and health illustrations, not video or live APIs", () => {
    expect((FAMILY_V4_HTML.match(/class="demo-phone response-art/g)||[])).toHaveLength(3);
    expect((FAMILY_V4_HTML.match(/data-response=/g)||[])).toHaveLength(3);
    for (const token of ['Example Family GPS alert','Personal baseline','meet-stage meet-b','meet-stage meet-c','required phone notification settings','does not confirm attendance or school pickup','It is not a medical diagnosis','does not automatically dispatch help']) expect(FAMILY_V4_HTML).toContain(token);
    for (const token of ['<video','<iframe','AirTag','AggregateRating','testimonial']) expect(FAMILY_V4_HTML).not.toContain(token);
  });
  it("shows current public prices while keeping Ring billing and offer separate", () => {
    for (const token of ['$30', '$15', '$144', '$288', 'Up to 6 people','up to five family members','No automatic charge on the direct trial.','Ring billing is separate.']) expect(FAMILY_V4_HTML).toContain(token);
    expect(FAMILY_V4_HTML).toMatch(/save 20% with annual billing/i);
    expect(FAMILY_V4_HTML).not.toMatch(/33%|until December 31|\$(?:10|20|120|240)\b/);
    expect(FAMILY_V4_HTML).not.toMatch(/<del\b[^>]*>\$(?:15|30)<\/del>/);
    const ring=FAMILY_V4_HTML.split('id="ring"')[1].split('</section>')[0];
    expect(ring).not.toMatch(/\$\d|\d+%|works with Ring/i);
    expect(ring).toContain('Only Amazon Ring subscribers can share compatible Ring camera footage during a Panic Alarm.');
  });
  it("scopes every selector/keyframe and preserves final source timing and Ring containment", () => {
    const css=read('client/src/pages/family-v4.css');const tree=postcss.parse(css);
    tree.walkRules((rule:any)=>{let p=rule.parent;while(p){if(p.type==='atrule'&&p.name.endsWith('keyframes'))return;p=p.parent;}expect(rule.selectors.every((s:string)=>s.startsWith('.family-v4')),rule.selector).toBe(true);});
    tree.walkAtRules((rule:any)=>{if(rule.name.endsWith('keyframes'))expect(rule.params).toMatch(/^family-v4-/);});
    for (const token of ['animation:family-v4-v2trace 5s','animation:family-v4-v2pulse 2.5s','animation:family-v4-meetBeat 6s','animation-delay:2s','animation-delay:4s','aspect-ratio:1.22','aspect-ratio:1.2','inset:24px','inset:16px','animation:family-v4-float 9s','object-fit:contain','object-fit:cover','.family-v4 .orbit{']) expect(css).toContain(token);
    expect(css).not.toContain('object-fit:family-v4-');
  });
  it("uses existing shared shell and lifecycle controller without disabling zoom", () => {
    const source=read('client/src/pages/Families.tsx');expect(source).toContain('<Layout>');expect(source).not.toContain('<Navbar');expect(source).not.toContain('<Footer');expect(source).toContain('return initializeFamilyV4(root.current)');expect(source).not.toContain('maximum-scale');
  });
  it("uses exact supplied title/description and owner-approved staging index policy", () => {
    expect(ROUTE_META['/families'].title).toBe('MySentry Family Safety | Family GPS, Safety Check & Emergency Support');
    expect(ROUTE_META['/families'].description).toBe('Family GPS arrival and departure alerts, Safety Check Alerts, emergency SOS and 24/7 monitoring for your kids, aging parents and you. Try MySentry free.');
    expect(isNoindexPath('/families/')).toBe(true);expect(isNoindexPath('/how-it-works')).toBe(false);
    expect(read('server/seo/render-seo-html.ts')).toContain('${FAMILY_V4_HTML}</main>');
  });
  it("applies Family initial CSS and leaves ordinary routes as preloads", () => {
    const routes=[{pattern:'/families',files:['/_app/Families-123.css']},{pattern:'/females',files:['/_app/Females-123.css']}];
    expect(injectRoutePreloads('<head></head>','/families',routes)).toContain('rel="stylesheet"');
    expect(injectRoutePreloads('<head></head>','/females',routes)).toContain('rel="preload" as="style"');
  });
  it("contains no prohibited punctuation in page public code", () => {
    for (const file of ['shared/family-v4.ts','client/src/pages/Families.tsx','client/src/pages/family-v4.css','client/src/pages/family-v4.controller.ts'])expect(read(file)).not.toMatch(/[\u2013\u2014]/);
  });
  it("permits enlarged hero text to wrap and suppresses sticky collisions with readable copy", () => {
    expect(read('client/src/pages/family-v4.css')).toContain('.family-v4 #hero h1 .hero-line{white-space:normal!important;overflow-wrap:anywhere}');
    expect(read('client/src/pages/family-v4.css')).toContain('.family-v4 .note a{text-decoration:underline;text-underline-offset:.15em}');
    const controller = read('client/src/pages/family-v4.controller.ts');
    expect(controller).toContain('const readableCopy =');
    expect(controller).toContain('const copyCollides = readableCopy.some');
    expect(controller).toContain('!copyCollides');
  });
  it("serves the approved V4 at the existing family use-case URL without duplicating the page", () => {
    const route = '/use-cases/family-safety-app';
    expect(read('client/src/pages/use-cases/FamilySafetyApp.tsx')).toContain('export { default } from "../Families"');
    expect(ROUTE_META[route]).toEqual(ROUTE_META['/families']);
    expect(isNoindexPath(route)).toBe(true);
    expect(isNoindexPath(route + '/')).toBe(true);
    expect(injectRoutePreloads('<head></head>', route, [{pattern:route,files:['/_app/FamilySafetyApp-123.css']}])).toContain('rel="stylesheet"');
    expect(read('server/seo/render-seo-html.ts')).toContain('["/families", "/use-cases/family-safety-app"].includes(meta.canonicalPath)');
  });
});
