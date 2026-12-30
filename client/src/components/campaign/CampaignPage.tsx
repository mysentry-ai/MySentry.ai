import { OfferText, PricingOfferBanner } from "@/components/MonthlyPrice";
import { useEffect, useRef, type ReactNode } from "react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import PerformanceImage from "@/components/PerformanceImage";
import type { CampaignAction, CampaignCard, CampaignPageData, CampaignSection, CampaignVisual } from "./types";
import FamilyGpsDemo from "./FamilyGpsDemo";
import { SceneSwitcher, ServiceVisual } from "./CampaignScenes";
import "./campaign.css";

type Props = { page: CampaignPageData; onDemoRequest?: () => void; children?: ReactNode; heroBanner?: ReactNode };

function Action({ action, secondary, onDemoRequest }: { action: CampaignAction; secondary?: boolean; onDemoRequest?: () => void }) {
  if (action.href === "#demo" && onDemoRequest) {
    return <button type="button" className={`campaign-button${secondary ? " secondary" : ""}`} onClick={onDemoRequest}>{action.label}<span aria-hidden="true">↗</span></button>;
  }
  return <a className={`campaign-button${secondary ? " secondary" : ""}`} href={action.href}>{action.label}<span aria-hidden="true">↗</span></a>;
}

function Visual({ visual, priority = false, floating = false }: { visual: CampaignVisual; priority?: boolean; floating?: boolean }) {
  return <figure className={`campaign-visual ${visual.kind}${floating ? " float" : ""}`}>
    <PerformanceImage src={visual.src} alt={visual.alt} width={visual.width} height={visual.height} decoding="async" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} sizes="(max-width: 740px) 90vw, (max-width: 1100px) 85vw, 620px" />
    {visual.caption && <figcaption>{visual.caption}</figcaption>}
  </figure>;
}

function Card({ card, number, onDemoRequest }: { card: CampaignCard; number: number; onDemoRequest?: () => void }) {
  return <article className="campaign-card compact" data-problem-id={card.problemId}>
    <div className="campaign-card-copy"><span className="campaign-number" aria-hidden="true">{String(number + 1).padStart(2, "0")}</span><h3>{card.title}</h3><p><OfferText text={card.text} /></p>{card.note?.trim() && <p className="campaign-note">{card.note}</p>}{card.action && <Action action={card.action} secondary onDemoRequest={onDemoRequest} />}</div>
  </article>;
}

function Section({ section, onDemoRequest }: { section: CampaignSection; onDemoRequest?: () => void }) {
  const interactive = Boolean(section.interaction && section.cards?.length);
  const visual = section.demo ? section.demo === "family-gps" ? <FamilyGpsDemo /> : <ServiceVisual mode={section.demo} /> : section.image ? <Visual visual={section.image} floating={section.image.kind === "mockup"} /> : <ServiceVisual mode={section.layout === "steps" ? "setup" : "response-flow"} />;
  const copy = <>{section.kicker && <p className="campaign-kicker">{section.kicker}</p>}<h2 id={`${section.id}-heading`}>{section.title}</h2>{section.text && <p className="campaign-lead">{section.text}</p>}{section.note?.trim() && <p className="campaign-note">{section.note}</p>}</>;
  const actions = <div className="campaign-actions">{section.action && <Action action={section.action} onDemoRequest={onDemoRequest} />}{section.secondaryAction && <Action action={section.secondaryAction} secondary onDemoRequest={onDemoRequest} />}</div>;
  return <section id={section.id} data-problem-id={section.problemId} className={`campaign-section campaign-${section.layout} tone-${section.tone || "light"}${interactive ? " has-switcher" : " has-split"}`} aria-labelledby={`${section.id}-heading`}>
    <div className="campaign-container">{interactive ? <><div className="campaign-section-copy campaign-switcher-heading" data-reveal>{copy}</div><SceneSwitcher section={section} renderAction={(secondary, index) => { const action = secondary ? section.secondaryAction : section.cards?.[index || 0]?.action || section.action; return action ? <Action action={action} secondary={secondary} onDemoRequest={onDemoRequest} /> : null; }} /></> : <div className="campaign-split"><div className="campaign-section-copy" data-reveal>{copy}{(section.action || section.secondaryAction) && actions}{section.cards && <div className="campaign-compact-cards">{section.cards.map((card, index) => <Card key={card.title} card={card} number={index} onDemoRequest={onDemoRequest} />)}</div>}{section.faqs && <div className="campaign-faqs">{section.faqs.map(faq => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p><OfferText text={faq.answer} /></p></details>)}</div>}</div><div className="campaign-section-visual" data-reveal>{visual}</div></div>}</div>
  </section>;
}

export default function CampaignPage({ page, onDemoRequest, children, heroBanner }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const revealAll = () => { el.classList.remove("motion-ready"); observer?.disconnect(); };
    const setup = () => {
      observer?.disconnect();
      if (media.matches || !("IntersectionObserver" in window)) { revealAll(); return; }
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("in-view"); observer?.unobserve(entry.target); }
      }), { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
      el.querySelectorAll<HTMLElement>("[data-reveal]").forEach(item => {
        if (item.getBoundingClientRect().top < window.innerHeight) item.classList.add("in-view");
        else observer?.observe(item);
      });
      el.classList.add("motion-ready");
    };
    setup();
    media.addEventListener("change", setup);
    const focusReveal = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      target.closest("[data-reveal]")?.classList.add("in-view");
    };
    el.addEventListener("focusin", focusReveal);
    return () => { observer?.disconnect(); media.removeEventListener("change", setup); el.removeEventListener("focusin", focusReveal); };
  }, [page.id]);
  const faqItems = page.sections.flatMap(section => section.faqs || []);
  const faqSchema = faqItems.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqItems.map(faq => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) } : undefined;
  return <Layout>
    <SEO title={page.title} description={page.description} canonical={`https://mysentry.ai${page.route}`} schema={faqSchema} />
    <div ref={root} className={`campaign campaign-${page.id}`} data-campaign-page={page.id}>
      <section className="campaign-hero" aria-labelledby="campaign-hero-heading">
        {heroBanner}
        <div className="campaign-container campaign-hero-grid">
          <div className="campaign-hero-copy"><p className="campaign-kicker">{page.hero.kicker}</p><h1 id="campaign-hero-heading">{page.hero.title}</h1><p className="campaign-lead">{page.hero.text}</p><div className="campaign-actions"><Action action={page.hero.primaryAction} onDemoRequest={onDemoRequest} />{page.hero.secondaryAction && <Action action={page.hero.secondaryAction} secondary onDemoRequest={onDemoRequest} />}</div>{page.route === "/integrations/ring" && !heroBanner && <PricingOfferBanner className="mt-6" />}{page.hero.note?.trim() && <p className="campaign-note">{page.hero.note}</p>}{page.hero.proof && <ul className="campaign-proof">{page.hero.proof.map(point => <li key={point}>{point}</li>)}</ul>}</div>
          <div className={`campaign-hero-visual${page.hero.mockup ? " composition" : ""}`}><Visual visual={page.hero.image} priority floating={page.hero.image.kind === "mockup"} />{page.hero.mockup && <div className="campaign-hero-mockup"><Visual visual={page.hero.mockup} floating /></div>}</div>
        </div>
      </section>
      {page.sections.map(section => <Section key={section.id} section={section} onDemoRequest={onDemoRequest} />)}
    </div>
    {children}
  </Layout>;
}
