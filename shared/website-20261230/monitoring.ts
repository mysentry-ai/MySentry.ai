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

const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";
// Existing real Safety Check screen referenced by the approved homepage's monitoring card.
// This is an alert-follow-up screen, not a monitoring dashboard or a Panic trigger.
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const contactAlert = "/homepage-v14.20261203/mysentry-emergency-contact-alert-screen-453w.webp";

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

const page: ApprovedPage = {
  path: "/features/24-7-professional-monitoring",
  eyebrow: "24/7 PROFESSIONAL MONITORING",
  headline: "An alert is only the beginning. A person reviews it.",
  intro: "24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans. When a supported alert is not answered, a monitoring professional can review the details, try to reach you and help coordinate emergency assistance when appropriate.",
  heroImage: monitoringStation,
  heroAlt: "Illustrative professional monitoring agent at a monitoring station",
  heroKind: "photo",
  heroNote: "7-day free trial. No credit card needed. Cancel anytime.",
  cta: TRIAL_CTA,
  pricing: true,
  boundaries: BOUNDARIES,
  sections: [
    {
      id: "monitoring-story",
      heading: "Who follows up after an alert?",
      body:
        paragraph("When a safety concern develops, you need a clear plan for who receives an alert, what permitted context may be available, and when to contact emergency services directly.") +
        paragraph("You remain the decision-maker. MySentry adds a supplemental review layer to a plan that includes trusted contacts, local emergency resources, and practical backup steps.", "gps-empathy") +
        paragraph("MySentry professional monitoring may receive a supported alert, review permitted context, attempt contact, notify trusted contacts, or coordinate with emergency services when appropriate. It is a supplemental service and does not guarantee detection, delivery, contact, escalation, response, or arrival."),
      cta: true,
    },
    {
      id: "monitoring-steps",
      eyebrow: "ALERT, CONTACTS, PROFESSIONAL REVIEW",
      heading: "From alert to professional review.",
      tone: "soft",
      body:
        steps([
          {
            title: "An alert starts a safety check.",
            text: "Raise a Panic Alarm, or use supported-device detection. Follow the safety check on your device.",
            image: safetyCheck,
            alt: "Existing MySentry Safety Check screen showing alert follow-up and a request to reply or call",
          },
          {
            title: "Your trusted people are notified.",
            text: "Your configured contacts receive the alert and available incident details.",
            image: contactAlert,
            alt: "MySentry emergency contact alert screen with Respond and Not now options",
          },
          {
            title: "A person can review the details.",
            text: "A monitoring professional can review details and help coordinate emergency assistance when appropriate.",
            image: monitoringStation,
            alt: "Illustrative professional monitoring agent reviewing information at a monitoring station",
          },
        ]) +
        paragraph("Timing, delivery, contact, escalation, emergency-service response, and arrival are not guaranteed.", "gps-note"),
      cta: true,
    },
    {
      id: "monitoring-after-alert",
      heading: "Respond to the safety check if you can.",
      body:
        paragraph("If safe and able, the user may respond to, cancel, or close the alert.") +
        paragraph("Professional monitoring may review permitted context and attempt contact.") +
        paragraph("Trusted contacts may receive information according to the configured feature and permissions.") +
        paragraph("Call 911 or local emergency services directly whenever it is safe and appropriate. MySentry does not guarantee alert delivery, contact, escalation, response, or arrival.", "gps-note"),
      image: safetyCheck,
      imageAlt: "Existing MySentry Safety Check screen illustrating alert follow-up, not a monitoring dashboard",
    },
    {
      id: "monitoring-context",
      heading: "What the monitoring professional can see",
      tone: "soft",
      body:
        list([
          "Location.",
          "Phone battery level.",
          "Live audio and video only when enabled and permitted.",
          "Compatible Ring camera footage during a Panic Alarm.",
        ]) +
        paragraph("Available location, audio, video, and account context depend on supported features, selected settings, permissions, and the active workflow.") +
        paragraph("Only Amazon Ring subscribers can share compatible Ring camera footage during a Panic Alarm.") +
        paragraph("What happens depends on your device, permissions, app state, connectivity, region, and current service availability.", "gps-note") +
        '<p><a class="gps-link" href="/privacy">Read our privacy policy ↗</a></p>',
    },
    {
      id: "monitoring-your-plan",
      heading: "Keep a separate backup plan.",
      body:
        paragraph("Use professional monitoring as one layer alongside emergency services and trusted local support.") +
        paragraph("Review permissions and information-sharing choices before an alert occurs.") +
        paragraph("Keep a separate backup plan for low battery, lost devices, or unavailable connectivity.") +
        paragraph("A currently supported phone and, for optional wearable features, a supported watch configuration. Confirm exact compatibility before enrollment.") +
        paragraph("Required notification, location, microphone, camera, motion, background, and contact permissions depend on the selected supported workflow.") +
        paragraph("Alert delivery and context sharing require an available supported network connection. Keep a separate plan for disconnected settings.") +
        paragraph("MySentry is not a medical device and does not guarantee detection, alert delivery, contact, escalation, emergency-service response, or arrival.", "gps-note"),
    },
    {
      id: "monitoring-pricing",
      eyebrow: "INCLUDED IN ALL PAID PLANS",
      heading: "Choose a plan for your people.",
      tone: "soft",
      body:
        monthlyPricingSummaryHtml().replace("<p>Ring $4.99/month per device is a separate Ring offer.</p>", "") +
        paragraph("Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.") +
        paragraph("Opening this page or tapping the link does not activate a trial.", "gps-note") +
        '<p><a class="gps-link" href="/pricing">Compare plan details ↗</a></p>',
      cta: true,
    },
    {
      id: "monitoring-faq-close",
      heading: "Your monitoring questions.",
      body:
        faqs([
          {
            question: "Who provides professional monitoring?",
            answer: "24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.",
          },
          {
            question: "What happens when professional monitoring receives an alert?",
            answer: "A supported MySentry alert may be routed to the monitoring workflow. An agent may review permitted available context, attempt contact, and coordinate with designated contacts or emergency services when appropriate. Timing and outcomes vary.",
          },
          {
            question: "Is professional monitoring available for every setup and situation?",
            answer: "No. Availability depends on supported devices, settings, permissions, connectivity, region, system availability, and incident conditions. Confirm your setup and current service availability before relying on it.",
          },
          {
            question: "Does MySentry replace calling emergency services?",
            answer: "No. Call 911 or local emergency services directly whenever it is safe and appropriate. MySentry does not guarantee alert delivery, contact, escalation, response, or arrival.",
          },
          {
            question: "What information may be shared after an alert?",
            answer: "Available location, audio, video, and account context depend on supported features, selected settings, permissions, and the active workflow.",
          },
        ]) +
        '<p><a class="gps-link" href="/features/panic-button-app">Panic Alarm ↗</a> · <a class="gps-link" href="/features/safety-check-in-app">Safety Checks ↗</a> · <a class="gps-link" href="/how-it-works">How MySentry Works ↗</a></p>' +
        `<h3>${escapeHtml("Know what happens after an alert.")}</h3>` +
        paragraph("Use professional monitoring as one layer alongside emergency services and trusted local support.") +
        action(TRIAL_CTA),
    },
  ],
};

export default page;
