import { monthlyPricingSummaryHtml } from "../monthly-pricing-html";
import {
  action,
  BOUNDARIES,
  escapeHtml,
  faqs,
  steps,
  TRIAL_CTA,
  type ApprovedPage,
} from "./template";

const fallWatch = "/how-it-works-v14.20261204/visual-892aa163a764.webp";
// Actual alert-review screen from the approved homepage monitoring card.
// This is not a Panic trigger, countdown replacement, or monitoring dashboard.
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";
const seniorWatch = "/images/happy-senior-watch-800w.jpg";
// The private v2 webinar GIF could not be retrieved. No replacement demo is used.

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

const page: ApprovedPage = {
  path: "/features/fall-detection-app",
  eyebrow: "FALL DETECTION",
  headline: "What if you fall and can't get up?",
  intro: "A supported watch may identify a fall-like event and start a check-in, giving the wearer a chance to respond before an alert workflow continues.",
  heroImage: fallWatch,
  heroAlt: "MySentry smartwatch screen for a supported fall-detection workflow",
  heroKind: "screen",
  heroNote: "7-day free trial. No credit card needed. Cancel anytime.",
  cta: TRIAL_CTA,
  pricing: true,
  boundaries: BOUNDARIES,
  sections: [
    {
      id: "fall-story",
      heading: "A fall may make it difficult to reach a phone.",
      body:
        paragraph("A fall may make it difficult to reach a phone, explain what happened, or contact someone you trust.") +
        paragraph("Prepare for a fall check-in that supports independence while giving family members a defined next step when the wearer does not confirm their status.", "gps-empathy") +
        paragraph("For an older adult living alone, a person working out solo, or a family preparing a safety plan, MySentry connects a supported watch and phone to a fall check-in. If a fall-like event is identified, the wearer may respond when able; permitted context may then follow configured contact and response steps. Setup, connectivity, and detection limits still apply.") +
        paragraph("More backup when you may not be able to ask.") +
        paragraph("No detection system identifies every fall.", "gps-note"),
      image: seniorWatch,
      imageAlt: "Older man checking his watch outdoors",
      cta: true,
    },
    {
      id: "fall-example",
      heading: "Know what happens after an alert.",
      tone: "soft",
      body:
        paragraph("An alert can start a safety check, notify trusted contacts and reach a monitoring professional.") +
        paragraph("Alerts, contact and emergency response are not guaranteed. Keep devices charged and connected, with required permissions enabled. MySentry does not replace emergency services or medical advice. Call 911 or your local emergency number directly if you can.", "gps-note"),
    },
    {
      id: "fall-steps",
      eyebrow: "FROM A POSSIBLE FALL TO FOLLOW-UP",
      heading: "Are you safe? Or do you need help?",
      body:
        paragraph("After a possible fall or crash, MySentry checks if you’re okay.") +
        steps([
          {
            title: "A possible fall may begin a safety check.",
            text: "A supported watch evaluates available motion data while the required settings and app state are active. A possible fall may begin a Safety Check Alert on the connected devices.",
            image: fallWatch,
            alt: "Existing MySentry watch screen for a supported fall-detection workflow",
          },
          {
            title: "Respond to the safety check if you can.",
            text: "You may confirm that you are safe and close the alert when able.",
            image: safetyCheck,
            alt: "Actual MySentry Safety Check alert-follow-up screen from the homepage, not a Panic trigger",
          },
          {
            title: "A person can review the details.",
            text: "A monitoring professional can review details and help coordinate emergency assistance when appropriate.",
            image: monitoringStation,
            alt: "Illustrative professional monitoring agent at a monitoring station",
          },
        ]) +
        `<h3>${escapeHtml("Three possible outcomes")}</h3>` +
        list([
          "“I’m safe.” The check ends. No alarm is sent.",
          "“I need help.” A Panic Alarm starts right away.",
          "No response. An alarm can start automatically.",
        ]) +
        paragraph("If the alert continues, permitted context may be routed according to your settings, connection, and region.") +
        paragraph("Other safety checks may have different timers. Alerts need supported devices, settings and a connection.", "gps-note"),
      cta: true,
    },
    {
      id: "fall-after-alert",
      heading: "Your trusted people have a defined next step.",
      tone: "soft",
      body:
        paragraph("Your trusted people are notified. Your configured contacts receive the alert and available incident details.") +
        paragraph("24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.") +
        paragraph("MySentry fall detection is a supported-device safety feature. Compatible watch sensors may identify a fall-like event and begin a Safety Check Alert. If the alert continues, permitted context may be routed to trusted contacts and a professional response workflow, depending on settings, connection, and region. Detection, contact, escalation, and outcomes are not guaranteed.") +
        list([
          "A professional review agent may review available context for an alert.",
          "The agent may attempt contact through supported account or device channels.",
          "Trusted contacts or emergency services may be notified when appropriate.",
          "Timing, response, escalation, and arrival are not guaranteed.",
        ]) +
        paragraph("Available context can include location and phone battery level. Live audio and video are shared only when enabled and permitted.") +
        paragraph("A possible event begins a check-in or alert workflow rather than guaranteeing emergency dispatch.", "gps-note") +
        '<p><a class="gps-link" href="/features/24-7-professional-monitoring">Professional Monitoring ↗</a></p>',
      image: safetyCheck,
      imageAlt: "Actual MySentry Safety Check alert-follow-up screen used on the homepage",
    },
    {
      id: "fall-setup",
      heading: "Use a supported watch. Check the setup together.",
      body:
        list([
          "Apple Watch Series 7 or newer with watchOS 11 or later.",
          "Samsung Galaxy Watch 6 or newer, with a compatible Android phone.",
          "Compatible iPhone needed for Apple Watch.",
        ]) +
        paragraph("Check feature availability and required connectivity before setup.") +
        steps([
          {
            title: "Confirm Compatibility",
            text: "Verify the current supported watch, phone, software, region, permissions, and connectivity requirements.",
            image: fallWatch,
            alt: "Existing MySentry smartwatch screen; confirm the supported model and software before setup",
          },
          {
            title: "Keep the Required Setup Active",
            text: "Wear the supported watch and maintain the app state, sensor permissions, notifications, and connection needed for the feature.",
            image: seniorWatch,
            alt: "Older man checking his watch outdoors",
          },
          {
            title: "Respond to the Safety Check",
            text: "If a fall-like event is identified, confirm your status when able. The alert may continue when your status is not confirmed, following the configured workflow.",
            image: safetyCheck,
            alt: "Actual MySentry Safety Check screen illustrating alert follow-up",
          },
        ]) +
        paragraph("Required motion, fitness, notification, location, background, audio, or video permissions depend on the configured workflow.") +
        paragraph("Alert delivery and shared context require an available supported device and network connection.") +
        paragraph("Slow, gradual, or otherwise atypical falls may not be detected. Detection, contact, escalation, response, and arrival are not guaranteed.", "gps-note") +
        paragraph("Fall detection is not for use without a supported watch and phone, detecting every slow, gradual, or low-impact fall, or replacing a direct call to emergency services or medical care.", "gps-note"),
      cta: true,
    },
    {
      id: "fall-pricing",
      eyebrow: "MONITORING INCLUDED IN ALL PAID PLANS",
      heading: "Choose a plan for your people.",
      tone: "soft",
      body:
        monthlyPricingSummaryHtml() +
        paragraph("Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.") +
        '<p><a class="gps-link" href="/pricing">Compare plan details ↗</a></p>',
      cta: true,
    },
    {
      id: "fall-faq-close",
      heading: "Your fall-detection questions.",
      body:
        faqs([
          {
            question: "Does fall detection require a smartwatch?",
            answer: "Yes. MySentry fall detection requires a currently supported watch and phone configuration. Confirm exact models and software before enrollment.",
          },
          {
            question: "Does MySentry detect every fall?",
            answer: "No. Detection depends on the device, how it is worn, sensor data, app state, settings, permissions, connectivity, and the circumstances of the event.",
          },
          {
            question: "What happens after a possible fall?",
            answer: "The app may begin a safety check. If the alert continues, permitted context may be routed to configured contacts and a supported monitoring workflow.",
          },
          {
            question: "What does MySentry add after a fall-like event continues through the check-in?",
            answer: "MySentry may route a fall-like event that continues through the check-in through a Safety Check or Panic Alarm workflow, to configured contacts, and to professional review, using permitted incident context.",
          },
          {
            question: "Will it work if I fall and pass out?",
            answer: "A connected watch with fall detection turned on starts a safety check after a detected hard fall. If you cannot answer, an alarm may be sent. Not every fall is detected.",
          },
          {
            question: "Does MySentry replace 911?",
            answer: "No. MySentry does not replace emergency services or medical advice, and cannot guarantee detection, contact or rescue. Call 911 or your local emergency number directly if you are able.",
          },
        ]) +
        '<p><a class="gps-link" href="/guides/wearable-fall-detection-limitations">Wearable Fall Detection Limitations ↗</a> · <a class="gps-link" href="/integrations/apple-watch">Apple Watch Integration ↗</a> · <a class="gps-link" href="/integrations/samsung-galaxy-watch">Samsung Galaxy Watch Integration ↗</a> · <a class="gps-link" href="/seniors">Senior Safety ↗</a></p>' +
        `<h3>${escapeHtml("Keep living your life. Have a plan for help.")}</h3>` +
        paragraph("Start the 7-day free trial, then set up supported health alerts and a safety plan together. Cancel anytime.") +
        action(TRIAL_CTA),
    },
  ],
};

export default page;
