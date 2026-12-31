import { yearEndOfferHtml } from "../year-end-offer";
import { FREE_TRIAL_SIGNUP_URL } from "../plan-signup";

export type PageSection = { id: string; heading: string; eyebrow?: string; body: string; image?: string; imageAlt?: string; video?: string; poster?: string; tone?: "soft" | "dark"; cta?: boolean };
export type ApprovedPage = { path: string; eyebrow: string; headline: string; intro: string; heroImage: string; heroAlt: string; heroNote?: string; heroKind?: "photo" | "screen"; cta?: { text: string; href: string }; sections: PageSection[]; boundaries?: string; pricing?: boolean };
export const TRIAL_CTA = { text: "Start Your 7-Day Free Trial", href: FREE_TRIAL_SIGNUP_URL };
export const BOUNDARIES = "";
export function escapeHtml(s: string): string { return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;"); }
export function action(c = TRIAL_CTA): string { return `<a class="gps-button" href="${escapeHtml(c.href)}">${escapeHtml(c.text)} <span aria-hidden="true">↗</span></a>`; }
export function steps(items: {title:string; text:string; image?:string; alt?:string}[]): string {
  const visibleItems = items.filter(s => s.text.trim());
  return visibleItems.length ? `<div class="gps-setup" aria-label="Three practical steps">${visibleItems.map((s,i)=>`<article><span class="gps-step-number">${i+1}</span>${s.image?`<figure><img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.alt||s.title)}" loading="lazy" decoding="async"></figure>`:""}${s.title.trim()?`<h3>${escapeHtml(s.title)}</h3>`:""}<p>${escapeHtml(s.text)}</p></article>`).join("")}</div>` : "";
}
export function faqs(items: {question:string; answer:string}[]): string {
  const visibleItems = items.filter(f => f.question.trim() && f.answer.trim());
  return visibleItems.length ? `<div class="gps-faq">${visibleItems.map(f=>`<details><summary>${escapeHtml(f.question)}</summary><p>${escapeHtml(f.answer)}</p></details>`).join("")}</div>` : "";
}
export function renderApprovedPage(p: ApprovedPage): string {
  const c = p.cta || TRIAL_CTA;
  const heroArt = p.heroImage ? `<figure class="approved-hero-art ${p.heroKind === "photo" ? "photo" : "screen"}"><img src="${escapeHtml(p.heroImage)}" alt="${escapeHtml(p.heroAlt)}" loading="eager" decoding="async" fetchpriority="high"></figure>` : "";
  const sections = p.sections.map(s => {
    // Ring has its own separate offer. Do not promote it inside unrelated feature stories.
    const body = p.path === "/integrations/ring" || p.path === "/pricing" ? s.body : s.body.replace("<p>Ring $4.99/month per device is a separate Ring offer.</p>", "");
    const media = s.video ? `<figure><video controls playsinline preload="metadata" ${s.poster ? `poster="${escapeHtml(s.poster)}"` : ""}><source src="${escapeHtml(s.video)}" type="video/mp4">Your browser cannot play this demonstration.</video><figcaption>${escapeHtml(s.imageAlt || s.heading)}</figcaption></figure>` : s.image ? `<figure><img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.imageAlt || s.heading)}" loading="lazy" decoding="async"></figure>` : "";
    if (!body.trim() && !media && !s.cta) return "";
    return `<section class="gps-section ${s.tone === "soft" ? "gps-soft" : s.tone === "dark" ? "gps-service" : ""}" id="${escapeHtml(s.id)}"><div class="gps-wrap ${media ? "gps-split" : ""}"><div>${s.eyebrow ? `<p class="gps-kicker">${escapeHtml(s.eyebrow)}</p>` : ""}<h2>${escapeHtml(s.heading)}</h2>${body}${s.cta ? action(c) : ""}</div>${media}</div></section>`;
  }).join("");
  return `<div class="family-gps-page approved-website-page" data-approved-page="${escapeHtml(p.path)}"><section class="gps-hero">${p.path === "/partners" ? "" : yearEndOfferHtml()}<div class="gps-wrap gps-hero-grid${heroArt ? "" : " approved-no-hero-art"}"><div><nav class="gps-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="${escapeHtml(p.path)}">${escapeHtml(p.eyebrow)}</a></nav><p class="gps-kicker">${escapeHtml(p.eyebrow)}</p><h1>${escapeHtml(p.headline)}</h1>${p.intro.trim() ? `<p class="gps-lead">${escapeHtml(p.intro)}</p>` : ""}${action(c)}${p.heroNote?.trim() ? `<p class="gps-trial">${p.heroNote}</p>` : ""}</div>${heroArt}</div></section>${sections}</div>`;
}
