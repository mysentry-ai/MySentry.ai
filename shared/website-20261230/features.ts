import { monthlyPricingSummaryHtml } from "../monthly-pricing-html";
import {
  action,
  BOUNDARIES,
  escapeHtml,
  faqs,
  steps,
  TRIAL_CTA,
  type ApprovedPage,
  type PageSection,
} from "./template";

const wellness = "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp";
const familyGps = "/family-gps-homezone-960.cd859cea37e9.webp";
// Exact PANIC JPG and private v2 demos could not be retrieved. Visual edits are held.
const panicTrigger = "";
const fallWatch = "/how-it-works-v14.20261204/visual-892aa163a764.webp";
const crashScreen = "";
// This real Safety Check screen is referenced in the approved homepage monitoring card.
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const contactAlert = "/homepage-v14.20261203/mysentry-emergency-contact-alert-screen-453w.webp";
const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";
const meetSafe = "";
const automatedCall = "";
const emergencyContacts = "/nurses-v15.20261207/mysentry-emergency-contacts-interface-ac72569d.webp";

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const featureLink = (title: string, href: string): string =>
  `<p><a class="gps-link" href="${escapeHtml(href)}">${escapeHtml(`Explore ${title}`)} ↗</a></p>`;

type FeatureDoor = {
  id: string;
  title: string;
  problem: string;
  description: string;
  href: string;
  image: string;
  alt: string;
  note?: string;
};

// Problem lines are copied word-for-word from client/public/mysentry-homepage-v14.html.
// Keep this order: Critical Health, Family GPS, Panic, Fall, Crash, 24/7 Monitoring.
const coreFeatures: FeatureDoor[] = [
  {
    id: "critical-health",
    title: "Critical Health Readings & Alerts",
    problem: "Keep critical health readings in view.",
    description: "MySentry learns your usual resting heart rate from a supported watch. When a reading stays critical and you do not respond to the check, MySentry alerts your trusted contacts and 24/7 professional monitoring.",
    href: "/features/health-monitoring",
    image: wellness,
    alt: "Existing MySentry wellness readings interface on a phone and compatible watch",
    note: "Review supported readings and configured alerts from compatible wearables. Availability depends on device support, settings, permissions and connectivity. Informational wellness awareness, not diagnosis.",
  },
  {
    id: "family-gps",
    title: "Family GPS",
    problem: "Did they get there?",
    description: "See available family locations and detected place crossings on the Family Plan. Only the Family Admin manages zones; assigned children share automatically, subject to phone permissions and connectivity. Location is not proof of safety.",
    href: "/features/family-gps",
    image: familyGps,
    alt: "MySentry Family GPS app screen showing a saved Home Safety Zone and an arrival alert",
    note: "The map shows the most recently reported location. Zone crossings do not trigger Panic, emergency dispatch, monitoring or Ring cameras.",
  },
  {
    id: "panic",
    title: "Panic Alarm by voice, watch tap or phone",
    problem: "What if you need help but can’t make a call?",
    description: "Raise a Panic Alarm by voice, watch tap or phone. Your trusted contacts and 24/7 professional monitoring are alerted together.",
    href: "/features/panic-button-app",
    image: panicTrigger,
    alt: "Approved MySentry app home screen with the big red PANIC button",
    note: "You have 10 seconds to cancel an accidental in-app alarm. Available triggers and alert delivery depend on setup, permissions and connectivity.",
  },
  {
    id: "fall",
    title: "Fall Detection",
    problem: "What if you fall and can’t get up?",
    description: "Supported devices may identify a fall-like event and begin a Safety Check. Detection depends on device configuration and conditions; not every fall is detected.",
    href: "/features/fall-detection-app",
    image: fallWatch,
    alt: "Existing MySentry smartwatch screen showing a Fall Detected notification",
    note: "Apple Watch Series 7 or newer with watchOS 11 or later; Samsung Galaxy Watch 6 or newer. Supported devices, settings, permissions, power and connectivity apply.",
  },
  {
    id: "crash",
    title: "Crash Detection",
    problem: "What if a crash leaves you unable to respond?",
    description: "Supported phone or wearable signals may begin a crash-alert workflow. Available location and alert context depend on the device, permissions and connectivity; not every crash is detected.",
    href: "/features/crash-detection",
    image: crashScreen,
    alt: "Existing MySentry app screens showing the Crash Detected safety check and permitted Live video alert context",
    note: "Call 911 or local emergency services directly whenever it is safe and appropriate. MySentry does not guarantee alert delivery, contact, escalation, response, or arrival.",
  },
  {
    id: "monitoring",
    title: "24/7 Professional Monitoring & Emergency Response",
    problem: "Who follows up after an alert?",
    description: "A monitoring professional at Rapid Response Monitoring reviews supported details and helps coordinate emergency assistance when appropriate. Included in all paid plans.",
    href: "/features/24-7-professional-monitoring",
    image: safetyCheck,
    alt: "Existing MySentry Safety Check screen illustrating alert follow-up, not a monitoring dashboard",
    note: "Contact, dispatch and arrival are not guaranteed. Available location, audio, video, and account context depend on supported features, selected settings, permissions, and the active workflow.",
  },
];

// Five supporting features follow all six core doors. Wellness Signals stay with Critical Health.
const supportingFeatures: FeatureDoor[] = [
  {
    id: "alert-video-context",
    title: "Alert Video Context",
    problem: "Give the alert more context.",
    description: "During a supported safety workflow, permitted live video may add visual context for review. It is not continuous monitoring and cannot guarantee agent contact or emergency response.",
    href: "/features/live-video-response",
    image: crashScreen,
    alt: "Existing MySentry phone alert screens showing Live video context during a supported alert",
    note: "Live video and other shared context require an available supported connection. Keep a separate plan for a low-signal, disconnected, low-battery, or unavailable-device situation.",
  },
  {
    id: "safety-checks",
    title: "Safety Checks",
    problem: "What if someone you love isn’t answering?",
    description: "Send a Safety Check to a chosen contact when a call goes unanswered. Both people need active registered accounts. Sound and delivery depend on recipient settings and connection. An unanswered contact check does not automatically call professional monitoring.",
    href: "/features/safety-check-in-app",
    image: safetyCheck,
    alt: "MySentry contact Safety Check screen and the recipient’s Call or Reply options",
  },
  {
    id: "meetsafe",
    title: "MeetSafe",
    problem: "What if you’re meeting someone and want backup?",
    description: "Before a date, ride or client visit, set your check-in. An unresolved check follows your configured alert plan. Keep permissions and connection in place.",
    href: "/features/meetsafe-check-ins",
    image: meetSafe,
    alt: "Existing MySentry MeetSafe scheduling screen and Are you safe confirmation screen",
    note: "Timing, delivery, contact, escalation, emergency-service response, and arrival are not guaranteed.",
  },
  {
    id: "automated-call",
    title: "Automated Call",
    problem: "What if you need an easy way out of a bad situation?",
    description: "Before a meetup, schedule a pretend incoming call as a reason to step away. It is not an emergency call. Setup and connection affect delivery.",
    href: "/features/automated-call",
    image: automatedCall,
    alt: "Existing MySentry Automated Call settings screen alongside a scheduled incoming call example",
    note: "Automated Call is a supplemental planning feature. It is not an emergency service and does not guarantee delivery, contact, response, or outcome.",
  },
  {
    id: "emergency-contacts",
    title: "Emergency Contacts",
    problem: "What if nobody knows you need help?",
    description: "Add up to 5 trusted contacts who may receive permitted alert context, such as available location or status, when a safety workflow starts.",
    href: "/features/emergency-contacts",
    image: emergencyContacts,
    alt: "Existing MySentry emergency contact interface showing an Emergency Alert with Respond and Not now options",
    note: "Contact response is not guaranteed.",
  },
];

const coreSections: PageSection[] = coreFeatures.map((feature, index) => ({
  id: feature.id,
  eyebrow: `${String(index + 1).padStart(2, "0")} / 06 · ${index === 0 ? "YOUR PRIMARY ENTRY POINT" : "CORE FEATURES"}`,
  heading: feature.title,
  body:
    `<h3>${escapeHtml(feature.problem)}</h3>` +
    paragraph(feature.description) +
    (feature.note ? paragraph(feature.note, "gps-note") : "") +
    featureLink(feature.title, feature.href),
  image: feature.image,
  imageAlt: feature.alt,
  tone: index % 2 === 0 ? "soft" : undefined,
}));

const supportingCards = supportingFeatures.map((feature) =>
  `<article id="${escapeHtml(feature.id)}">${feature.image ? `<figure><img src="${escapeHtml(feature.image)}" alt="${escapeHtml(feature.alt)}" loading="lazy" decoding="async"></figure>` : ""}<h3>${escapeHtml(feature.title)}</h3><h4>${escapeHtml(feature.problem)}</h4>${paragraph(feature.description)}${feature.note ? paragraph(feature.note, "gps-note") : ""}${featureLink(feature.title, feature.href)}</article>`
).join("");

const page: ApprovedPage = {
  path: "/features",
  eyebrow: "EXPLORE THE SERVICE · CRITICAL HEALTH FIRST",
  headline: "Safety that fits your everyday.",
  intro: "Whatever life brings, have a way to stay connected and reach help.",
  heroImage: wellness,
  heroAlt: "Existing MySentry wellness readings interface on a phone and compatible watch",
  heroKind: "screen",
  heroNote: `<a class="gps-link" href="/features/health-monitoring">Start with Critical Health Readings &amp; Alerts ↗</a><br>Critical Health Readings &amp; Alerts is the primary entry point to MySentry.<br>7-day free trial. No credit card needed. Cancel anytime.`,
  cta: TRIAL_CTA,
  boundaries: BOUNDARIES,
  pricing: true,
  sections: [
    {
      id: "features-story",
      heading: "What if you can't call for help?",
      body:
        paragraph("Mom feels unwell, and she is home alone. Who knows when she needs support?") +
        paragraph("You deserve to live independently, with a way to reach help when it matters.", "gps-empathy") +
        paragraph("An alert matters. So does what follows. MySentry connects supported phone and watch alerts, your trusted people and professional monitoring in one safety plan.") +
        paragraph("Start with Critical Health Readings & Alerts. Choose MySentry alerts, check-ins, wellness context, and family updates. Each needs supported devices, permissions, connectivity, and service.") +
        paragraph("When a supported alert starts, MySentry organizes the context you permit, trusted-contact notifications, and professional review in one workflow. Each step depends on your settings, permissions, device, connection, and service conditions.") +
        paragraph("Go about your life. Have a plan for help."),
      image: "/images/happy-senior-watch-800w.jpg",
      imageAlt: "Older adult checking a watch",
      cta: true,
    },
    ...coreSections,
    {
      id: "supporting-features",
      heading: "Tools for the moment you’re in.",
      body:
        paragraph("A difficult moment, a planned check-in or an everyday family update. Start with the tools that fit your life.") +
        `<div class="gps-setup approved-supporting-features" aria-label="Five supporting features">${supportingCards}</div>`,
    },
    {
      id: "features-alert-steps",
      eyebrow: "ALERT, CONTACTS, PROFESSIONAL REVIEW",
      heading: "An alert is only the beginning.",
      tone: "soft",
      body:
        steps([
          {
            title: "An alert starts a safety check.",
            text: "Raise a Panic Alarm, or use supported-device detection. Follow the safety check on your device.",
            image: safetyCheck,
            alt: "Existing MySentry Safety Check screen illustrating alert follow-up",
          },
          {
            title: "Your trusted people are notified.",
            text: "Your configured contacts receive the alert and available incident details.",
            image: contactAlert,
            alt: "Existing MySentry emergency contact alert screen with Respond and Not now options",
          },
          {
            title: "A person can review the details.",
            text: "A monitoring professional can review details and help coordinate emergency assistance when appropriate.",
            image: monitoringStation,
            alt: "Illustrative professional monitoring agent at the existing monitoring station photo",
          },
        ]) +
        paragraph("24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.") +
        paragraph("Timing, delivery, contact, escalation, emergency-service response, and arrival are not guaranteed.", "gps-note") +
        paragraph("Call 911 or local emergency services directly whenever it is safe and appropriate.", "gps-note"),
      cta: true,
    },
    {
      id: "features-pricing",
      heading: "Choose a plan for your people.",
      // Reuse the current-price helper verbatim; omit only the unrelated separate Ring offer on this index.
      body:
        monthlyPricingSummaryHtml().replace("<p>Ring $4.99/month per device is a separate Ring offer.</p>", "") +
        paragraph("Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.") +
        '<p><a class="gps-link" href="/pricing">Compare plan details ↗</a></p>',
      cta: true,
    },
    {
      id: "features-faq-close",
      heading: "Your feature questions.",
      tone: "soft",
      body:
        faqs([
          {
            question: "Do I need a smartwatch?",
            answer: "No. Core phone-based safety features do not require a smartwatch. Some detection features require a compatible wearable.",
          },
          {
            question: "Who provides professional monitoring?",
            answer: "24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.",
          },
          {
            question: "Is live video always on?",
            answer: "No. MySentry should not be described as continuous video monitoring. Any available video context depends on a supported active workflow, supported device, selected settings, and permissions.",
          },
          {
            question: "Does MySentry replace calling emergency services?",
            answer: "No. Call 911 or local emergency services directly whenever it is safe and appropriate. MySentry does not guarantee alert delivery, contact, escalation, response, or arrival.",
          },
        ]) +
        `<h3>${escapeHtml("Go about your life. Have a plan for help.")}</h3>` +
        paragraph("Choose your contacts, check device support and permissions, then activate your plan.") +
        action(TRIAL_CTA),
    },
  ],
};

export default page;
