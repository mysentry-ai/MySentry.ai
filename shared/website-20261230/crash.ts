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

// Required v2 demo could not be retrieved. Do not insert a replacement screen.
const crashCheck = "";
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const contactAlert = "/homepage-v14.20261203/mysentry-emergency-contact-alert-screen-453w.webp";
const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";
const phones = "/how-it-works-v14.20261204/devices-phones-user.webp";

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

// Use the current shared price strip without an unrelated Ring promotion.
// The helper and every Individual/Family price remain unchanged.
const pricingHtml = monthlyPricingSummaryHtml().replace(
  "<p>Ring $4.99/month per device is a separate Ring offer.</p>",
  "",
);

const page: ApprovedPage = {
  path: "/features/crash-detection",
  eyebrow: "CRASH DETECTION",
  headline: "What if a crash leaves you unable to respond?",
  intro: "A supported phone may identify a crash-like event and begin a safety check-in.",
  heroImage: "/images/challenge-senior-crash-800w.jpg",
  heroAlt: "Older adult driving, illustrating travel-safety planning",
  heroKind: "photo",
  heroNote: "7-day free trial. No credit card needed. Cancel anytime. Detection and emergency response are not guaranteed.",
  cta: TRIAL_CTA,
  pricing: true,
  boundaries: BOUNDARIES,
  sections: [
    {
      id: "crash-story",
      heading: "Who would know if you couldn’t respond?",
      body:
        paragraph("After a serious vehicle incident, you may be unable to unlock a phone, explain where you are, or contact a trusted person.") +
        paragraph("Preparing an alert workflow before a drive may reduce uncertainty, but no app identifies or resolves every crash.", "gps-empathy") +
        paragraph("MySentry crash detection is a supported-device safety feature, not a guarantee that every vehicle incident will be detected. A compatible phone may identify crash-like motion and begin a safety check. If the alert continues, permitted location or other available context may be shared with trusted contacts and a qualifying monitoring workflow."),
      image: crashCheck,
      imageAlt: "Existing MySentry crash-detected safety check screen with I Need Help and I Am Safe options",
      cta: true,
    },
    {
      id: "crash-steps",
      eyebrow: "ALERT, CONTACTS, PROFESSIONAL REVIEW",
      heading: "From a possible crash to a person who can review it.",
      tone: "soft",
      body:
        steps([
          {
            title: "An alert starts a safety check.",
            text: "A supported phone evaluates available motion data while the required app state and permissions are active. A possible crash may begin a Safety Check Alert for you to confirm your status.",
            image: crashCheck,
            alt: "Existing MySentry crash-detected screen asking whether you are safe or need help",
          },
          {
            title: "Your trusted people are notified.",
            text: "Your configured contacts receive the alert and available incident details.",
            image: contactAlert,
            alt: "Existing MySentry emergency contact alert screen",
          },
          {
            title: "A person can review the details.",
            text: "A monitoring professional can review details and help coordinate emergency assistance when appropriate.",
            image: monitoringStation,
            alt: "Illustrative professional monitoring agent at a monitoring station",
          },
        ]) +
        paragraph("If the alert continues, permitted context may be routed according to your plan, settings, connectivity, and region.") +
        paragraph("24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.") +
        paragraph("Response, escalation, emergency-service availability, and arrival are not guaranteed.", "gps-note"),
      cta: true,
    },
    {
      id: "crash-safety-check",
      heading: "Are you safe? Or do you need help?",
      body:
        paragraph("After a possible fall or crash, MySentry checks if you’re okay.") +
        steps([
          {
            title: "“I’m safe.”",
            text: "The check ends. No alarm is sent.",
          },
          {
            title: "“I need help.”",
            text: "A Panic Alarm starts right away.",
          },
          {
            title: "No response.",
            text: "An alarm can start automatically.",
          },
        ]) +
        paragraph("Review or cancel the alert if you are safe and able to respond.") +
        paragraph("Alerts need supported devices, settings and a connection.", "gps-note"),
      image: crashCheck,
      imageAlt: "Existing MySentry crash safety check with safe and help response choices; example screen, not a guaranteed timer",
    },
    {
      id: "crash-after-alert",
      heading: "Know what happens after an alert.",
      tone: "soft",
      body:
        list([
          "Trusted contacts may receive the context you have configured and permitted.",
          "Qualifying monitoring may review available context and attempt contact.",
          "A monitoring agent may attempt contact or coordinate with trusted contacts or emergency services when appropriate.",
        ]) +
        paragraph("Available location, audio, video, and contact context follows feature support and the permissions you enable.") +
        paragraph("A possible event begins a check-in or alert workflow rather than guaranteeing emergency dispatch.") +
        paragraph("Call 911 or local emergency services directly whenever you are able to do so safely.", "gps-note") +
        paragraph("Go about your life. Have a plan for help."),
      image: safetyCheck,
      imageAlt: "Existing homepage Safety Check screen showing contact alert follow-up, not the crash detection trigger",
    },
    {
      id: "crash-setup",
      heading: "Check your setup before the drive.",
      body:
        steps([
          {
            title: "Confirm Eligibility",
            text: "Verify that your phone, software, plan, region, permissions, and app settings support crash detection.",
            image: phones,
            alt: "Existing iPhone and Samsung Galaxy phone image; confirm exact phone eligibility before setup",
          },
          {
            title: "Keep the Required Settings Active",
            text: "Carry the supported phone and maintain the app state, motion permissions, notifications, and connectivity required for the feature.",
            image: contactAlert,
            alt: "Existing MySentry contact alert screen illustrating the notification workflow",
          },
          {
            title: "Review the Safety Check",
            text: "If a crash-like event is identified, respond to the check-in when you are able. A qualifying alert may continue if your safety cannot be confirmed.",
            image: crashCheck,
            alt: "Existing MySentry crash safety check response screen",
          },
        ]) +
        paragraph("A currently supported smartphone and software version. Confirm eligibility before relying on crash detection.") +
        paragraph("Required motion, notification, location, background, audio, or video permissions depend on the configured workflow.") +
        paragraph("Alert delivery and shared context require an available supported network connection.") +
        `<h3>${escapeHtml("Optional watches for supported wearable features")}</h3>` +
        paragraph("No watch is needed to start using phone safety tools.") +
        list([
          "Apple Watch Series 7 or newer, with watchOS 11 or later. Check feature availability and required connectivity before setup.",
          "Samsung Galaxy Watch 6 or newer, with a compatible Android phone. Check feature availability and required connectivity before setup.",
        ]) +
        `<h3>${escapeHtml("Who this is for")}</h3>` +
        list([
          "Drivers who carry a supported phone and meet the feature requirements",
          "Families preparing a safety workflow for a new driver",
          "People who regularly drive alone or take longer trips",
        ]) +
        `<h3>${escapeHtml("Do not rely on it for")}</h3>` +
        list([
          "Use without a supported phone, permissions, or network connection",
          "Motorcycle or bicycle incidents unless explicitly supported",
          "Replacing a direct call to 911 or local emergency services",
        ]) +
        paragraph("Crash detection depends on supported hardware, software, settings, permissions, connectivity, and event conditions.", "gps-note") +
        paragraph("MySentry is not a replacement for emergency services and is not a medical device. Detection, contact, escalation, response, and arrival are not guaranteed.", "gps-note"),
      cta: true,
    },
    {
      id: "crash-pricing",
      eyebrow: "MONITORING INCLUDED IN ALL PAID PLANS",
      heading: "Choose a plan for your people.",
      tone: "soft",
      body:
        pricingHtml +
        paragraph("Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.") +
        paragraph("Downloading alone does not activate a trial.", "gps-note") +
        '<p><a class="gps-link" href="/pricing">Compare plan details ↗</a></p>',
      cta: true,
    },
    {
      id: "crash-faq-close",
      heading: "Your crash detection questions.",
      body:
        faqs([
          {
            question: "Does MySentry detect every car crash?",
            answer: "No. Detection depends on the supported phone, sensor data, app state, settings, permissions, connectivity, and the circumstances of the event.",
          },
          {
            question: "What happens after a possible crash is identified?",
            answer: "The app may begin a Safety Check Alert. If the alert continues, permitted context may be routed to configured contacts and a supported monitoring workflow.",
          },
          {
            question: "When should I call 911 directly after a crash?",
            answer: "If you are able to safely call 911 or local emergency services during an immediate emergency, do so. MySentry may add a qualifying crash alert, permitted context, configured contacts, and professional monitoring to the supported workflow.",
          },
          {
            question: "Will crash detection work without connectivity?",
            answer: "Some device actions may still be available, but sending an alert or sharing context requires an available supported connection. Delivery is not guaranteed.",
          },
          {
            question: "What if my family misses the alert?",
            answer: "24/7 professional monitoring is included in all paid plans. A monitoring professional can review available alert details and help coordinate emergency assistance when appropriate. Contact and response are not guaranteed.",
          },
        ]) +
        '<p><a class="gps-link" href="/features/panic-button-app">Panic Alarm ↗</a> · <a class="gps-link" href="/features/24-7-professional-monitoring">Professional Monitoring ↗</a> · <a class="gps-link" href="/use-cases/teen-driver-safety">Teen Driver Safety ↗</a> · <a class="gps-link" href="/how-it-works">How MySentry Works ↗</a></p>' +
        `<h3>${escapeHtml("Have a plan before you drive.")}</h3>` +
        paragraph("Preparing an alert workflow before a drive may reduce uncertainty, but no app identifies or resolves every crash.") +
        action(TRIAL_CTA),
    },
  ],
};

export default page;
