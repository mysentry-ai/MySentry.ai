import { useRef, useState, type KeyboardEvent } from "react";
import { Bell, Check, MapPin, Settings, ShieldCheck, Smartphone, Users } from "lucide-react";
import PerformanceImage from "@/components/PerformanceImage";
import type { CampaignSection } from "./types";

export function ServiceVisual({ mode }: { mode: "response-flow" | "setup" }) {
  const [active, setActive] = useState(0);
  const setup = mode === "setup";
  const steps = setup ? [
    { title: "Your device", text: "Start with a supported phone. Add a compatible watch for its supported workflows.", icon: Smartphone },
    { title: "Your settings", text: "Check connection, device permissions and the controls you plan to use.", icon: Settings },
    { title: "Your people", text: "Choose trusted contacts. Agree what they should do alongside your local emergency plan.", icon: Users },
  ] : [
    { title: "Start an alert", text: "Use a configured Panic control, or a supported safety check. Detection and delivery are not guaranteed.", icon: Bell },
    { title: "Add context", text: "Available location and other permitted context help explain the supported incident.", icon: MapPin },
    { title: "Coordinate next steps", text: "Chosen contacts and paid-plan professional monitoring form your response plan. Emergency escalation follows verification.", icon: ShieldCheck },
  ];
  return <div className="campaign-service-visual" data-service-demo aria-label={setup ? "Illustration of MySentry setup" : "Illustration of an alert-based response plan"}>
    <div className="campaign-demo-label"><span>{setup ? "Make it yours" : "One connected service"}</span><span>Illustrative workflow</span></div>
    <div className="campaign-service-orbit" aria-hidden="true"><div className="campaign-orbit-line" /><span className="campaign-orbit-icon one"><Smartphone size={25} /></span><span className="campaign-orbit-icon two"><Users size={25} /></span><span className="campaign-orbit-icon three"><ShieldCheck size={25} /></span><div className="campaign-service-center"><ShieldCheck size={35} /><strong>MySentry</strong><span>{setup ? "Your safety plan" : "Alert-based support"}</span></div></div>
    <div className="campaign-service-steps" aria-label="Explore the workflow">{steps.map(({ title, icon: Icon }, index) => <button type="button" key={title} aria-pressed={active === index} onClick={() => setActive(index)}><Icon size={18} aria-hidden="true" /><span>{title}</span>{active === index && <Check size={15} aria-hidden="true" />}</button>)}</div>
    <div className="campaign-service-detail" role="status" aria-live="polite"><strong>{steps[active].title}</strong><p>{steps[active].text}</p></div>
    {!setup && <p className="campaign-demo-note">Incident-based review, not continuous surveillance. Call emergency services first when safe and able.</p>}
  </div>;
}

export function SceneSwitcher({ section, renderAction }: { section: CampaignSection; renderAction: (secondary?: boolean, index?: number) => React.ReactNode }) {
  const cards = section.cards || [];
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const keyboard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "ArrowRight" ? (index + 1) % cards.length : event.key === "ArrowLeft" ? (index + cards.length - 1) % cards.length : event.key === "Home" ? 0 : event.key === "End" ? cards.length - 1 : null;
    if (next !== null) { event.preventDefault(); setActive(next); buttons.current[next]?.focus(); }
  };
  return <div className={`campaign-switcher switcher-${section.interaction}`} data-scene-switcher data-reveal>
    <div className="campaign-switcher-top"><span>{section.interaction === "features" ? "Explore your safety plan" : "Find your moment"}</span><span aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")}</span></div>
    <div className="campaign-tabs" role="tablist" aria-label={`${section.title} scenes`}>{cards.map((card, index) => <button key={card.title} ref={el => { buttons.current[index] = el; }} id={`${section.id}-tab-${index}`} type="button" role="tab" aria-selected={active === index} aria-controls={`${section.id}-panel-${index}`} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={e => keyboard(e, index)}><span className="campaign-tab-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{card.title}</button>)}</div>
    <div className="campaign-scene-stack">{cards.map((card, index) => {
      const visual = card.image || section.image;
      return <div key={card.title} role="tabpanel" id={`${section.id}-panel-${index}`} aria-labelledby={`${section.id}-tab-${index}`} aria-hidden={active !== index} inert={active !== index} className={`campaign-scene${active === index ? " is-active" : ""}`} data-problem-id={card.problemId}>
        <div className="campaign-scene-copy"><span className="campaign-scene-eyebrow">{section.interaction === "features" ? "Built into your connected plan" : "An everyday situation"}</span><h3>{card.title}</h3><p>{card.text}</p>{card.note && <p className="campaign-note">{card.note}</p>}<div className="campaign-actions">{renderAction(false, index)}{renderAction(true, index)}</div></div>
        <div className="campaign-scene-visual">{active === index && visual ? <figure className={`campaign-visual ${visual.kind}${visual.kind === "mockup" ? " float" : ""}`}><PerformanceImage src={visual.src} alt={visual.alt} width={visual.width} height={visual.height} loading="lazy" decoding="async" sizes="(max-width:740px) 90vw, 620px" />{visual.caption && <figcaption>{visual.caption}</figcaption>}</figure> : active === index ? <ServiceVisual mode={section.demo === "setup" ? "setup" : "response-flow"} /> : null}</div>
      </div>;
    })}</div>
    <div className="campaign-scene-progress" aria-hidden="true">{cards.map((_, index) => <span key={index} className={index === active ? "active" : ""} />)}</div>
  </div>;
}
