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

// The exact mandatory PANIC JPG could not be retrieved. Its visual is held.
// Empty media is intentionally omitted; never use a countdown or other substitute.
const panicHome = "";
// Real alert-follow-up screens used by the approved homepage. Neither is a
// Panic trigger or a professional monitoring dashboard.
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const contactAlert = "/homepage-v14.20261203/mysentry-emergency-contact-alert-screen-453w.webp";
const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

const page: ApprovedPage = {
  path: "/features/panic-button-app",
  eyebrow: "PANIC ALARM",
  headline: "Help, without making a call.",
  intro: "Raise a Panic Alarm by voice, watch tap or phone. Your trusted contacts and 24/7 professional monitoring are alerted together.",
  heroImage: panicHome,
  heroAlt: "MySentry app home screen with the big red PANIC button",
  heroKind: "screen",
  heroNote: escapeHtml("You have 10 seconds to cancel an accidental in-app alarm."),
  cta: TRIAL_CTA,
  pricing: true,
  boundaries: BOUNDARIES,
  sections: [
    {
      id: "panic-story",
      heading: "When there is little time to explain.",
      body:
        paragraph("In an unsafe or uncertain moment, there may be little time to unlock a phone, explain where you are, and contact several people.") +
        paragraph("Setting up an alert path ahead of time gives you a prepared way to signal that you want support, without promising a specific outcome.", "gps-empathy") +
        paragraph("The MySentry Panic Alarm gives a person a direct way to signal for support. A user-activated alert may share permitted location, audio, video, and account context with trusted contacts and the professional monitoring workflow.") +
        paragraph("In MySentry, a user-activated Panic Alarm may route permitted context to the professional monitoring workflow and up to 5 trusted contacts.") +
        paragraph("Available controls, delivery, contact, escalation, and outcomes depend on device, permissions, app state, connectivity, region, service configuration, and third parties.", "gps-note"),
      cta: true,
    },
    // The mandatory webinar Panic demo has not been recovered locally. Parent
    // must add only the verified existing demo; no placeholder video URL.
    {
      id: "panic-steps",
      eyebrow: "SET UP BEFORE YOU NEED SUPPORT",
      heading: "Your alert path, in three steps.",
      tone: "soft",
      body:
        steps([
          {
            title: "Set Up Your Alert Path",
            text: "Confirm the supported phone, watch, or voice control, plus the settings, permissions, region, and service details for your account.",
            image: panicHome,
            alt: "MySentry app home screen with the PANIC button; configure supported controls and permissions before use",
          },
          {
            title: "Start the Panic Alarm",
            text: "When you need support, use the available in-app, watch, or configured voice control to begin the alert workflow.",
            image: panicHome,
            alt: "Exact MySentry app home screen showing the big red PANIC button used to start an in-app alarm",
          },
          {
            title: "Route the Alert Context",
            text: "Trusted contacts and the professional monitoring workflow may receive the alert context supported by your device, settings, permissions, and connection.",
            image: contactAlert,
            alt: "MySentry emergency contact alert screen with Respond and Not now options",
          },
        ]) +
        paragraph("You have 10 seconds to cancel an accidental in-app alarm.") +
        paragraph("Other safety checks may have different timers. Alerts need supported devices, settings and a connection.", "gps-note"),
      cta: true,
    },
    {
      id: "panic-after-alert",
      heading: "A person can review the details.",
      body:
        paragraph("24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.") +
        paragraph("A monitoring agent may review the available context, attempt contact, and coordinate with trusted contacts or emergency services when appropriate.") +
        list([
          "If you are safe, cancel or close the alert when the available controls let you do so.",
          "Configured contacts may receive the alert information allowed by your settings and connection.",
          "A monitoring agent may attempt contact through supported channels when that service is available for the configured workflow.",
        ]) +
        paragraph("Call 911 or local emergency services directly whenever it is safe to do so. Response and arrival are not guaranteed.", "gps-note"),
      image: safetyCheck,
      imageAlt: "Existing MySentry Safety Check screen showing alert follow-up, not a Panic trigger or monitoring dashboard",
    },
    {
      id: "panic-context-setup",
      heading: "Choose what you enable before an alert.",
      tone: "soft",
      body:
        paragraph("Depending on the supported workflow and your permissions, available alert type, location, audio, video, contact, or account context may be shared.") +
        paragraph("Location, audio, video, and contact context follows feature support and the permissions you enable.") +
        list([
          "A currently supported smartphone. Watch and voice controls require additional supported devices, software, and setup.",
          "Notification, location, microphone, camera, background, and contact permissions depend on the controls and context you choose to enable.",
          "Alert delivery and live context require an available supported network connection.",
        ]) +
        paragraph("MySentry is not for covert tracking or recording without appropriate knowledge or consent.", "gps-note") +
        paragraph("MySentry does not guarantee alert delivery, monitoring contact, escalation, emergency-service response, or arrival. It is a supplemental tool, not a replacement for calling emergency services.", "gps-note") +
        '<p><a class="gps-link" href="/privacy">Read our privacy policy ↗</a></p>',
    },
    {
      id: "panic-your-plan",
      heading: "A prepared way to signal for support.",
      body:
        paragraph("The Panic Alarm is user-activated.") +
        paragraph("Available phone, watch, and voice controls depend on the supported configuration.") +
        paragraph("Shared context follows feature support and the permissions you enable.") +
        list([
          "People who commute, exercise, travel, or work alone",
          "Families preparing a trusted contact workflow",
          "Users who want more than one supported way to start an alert",
        ]) +
        paragraph("If it is safe to call 911 or local emergency services during an immediate emergency, do so. MySentry adds supported panic triggers, permitted context, configured contacts, and a professional monitoring workflow when that service is available.", "gps-note"),
      image: monitoringStation,
      imageAlt: "Existing illustrative professional monitoring agent at a monitoring station",
      cta: true,
    },
    {
      id: "panic-pricing",
      eyebrow: "MONITORING INCLUDED IN ALL PAID PLANS",
      heading: "Start with your own safety plan.",
      tone: "soft",
      body:
        monthlyPricingSummaryHtml() +
        paragraph("Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.") +
        paragraph("Opening this page or tapping the link does not activate a trial.", "gps-note") +
        '<p><a class="gps-link" href="/pricing">Compare plan details ↗</a></p>',
      cta: true,
    },
    {
      id: "panic-faq-close",
      heading: "Your Panic Alarm questions.",
      body:
        faqs([
          {
            question: "How do I activate the Panic Alarm?",
            answer: "Available controls may include the MySentry app, a supported watch, or a configured voice command. Exact options depend on device, software, plan, settings, permissions, and region.",
          },
          {
            question: "Starting a Panic Alarm yourself?",
            answer: "You have 10 seconds to cancel an accidental in-app alarm. Other safety checks may have different timers. Alerts need supported devices, settings and a connection.",
          },
          {
            question: "Does the Panic Alarm guarantee emergency dispatch?",
            answer: "No. A monitoring agent may coordinate with trusted contacts or emergency services when appropriate, but contact, escalation, response, and arrival are not guaranteed.",
          },
          {
            question: "What information may be shared?",
            answer: "Depending on the supported workflow and your permissions, available alert type, location, audio, video, contact, or account context may be shared.",
          },
          {
            question: "When should I call 911 directly?",
            answer: "If it is safe to call 911 or local emergency services during an immediate emergency, do so. MySentry adds supported panic triggers, permitted context, configured contacts, and a professional monitoring workflow when that service is available.",
          },
        ]) +
        '<p><a class="gps-link" href="/features/24-7-professional-monitoring">Professional Monitoring ↗</a> · <a class="gps-link" href="/features/emergency-contacts">Emergency Contacts ↗</a> · <a class="gps-link" href="/features/safety-check-in-app">Safety Checks ↗</a> · <a class="gps-link" href="/how-it-works">How MySentry Works ↗</a></p>' +
        `<h3>${escapeHtml("Set up your alert path before you need it.")}</h3>` +
        paragraph("Set up the supported Panic Alarm controls and permissions you want to use before an unsafe moment.") +
        action(TRIAL_CTA),
    },
  ],
};

export default page;
