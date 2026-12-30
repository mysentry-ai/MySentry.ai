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

const wellnessScreen = "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp";
const olderAdultWatch = "/images/happy-senior-watch-800w.jpg";
// Actual alert-follow-up screen referenced by the approved homepage monitoring card.
// This is not a Panic trigger, countdown, or monitoring dashboard.
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const contactAlert = "/homepage-v14.20261203/mysentry-emergency-contact-alert-screen-453w.webp";
const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

const page: ApprovedPage = {
  path: "/features/health-monitoring",
  eyebrow: "CRITICAL HEALTH - START HERE",
  headline: "A critical reading should not wait for a phone call.",
  intro: "MySentry learns your usual resting heart rate from a supported watch. When a reading stays critical and you do not respond to the check, MySentry alerts your trusted contacts and 24/7 professional monitoring.",
  heroImage: wellnessScreen,
  heroAlt: "MySentry wellness monitoring interface showing supported readings on a phone and compatible watch",
  heroKind: "screen",
  heroNote: "Critical health monitoring is the primary entry point to MySentry. 7-day free trial. No credit card needed. Cancel anytime.",
  cta: TRIAL_CTA,
  pricing: true,
  boundaries: `${BOUNDARIES} MySentry is not a medical device and does not diagnose, predict, treat, cure, or prevent a condition. It does not guarantee that every signal or concerning change will be identified.`,
  sections: [
    {
      id: "health-problem",
      heading: "A reading needs a next step.",
      body:
        paragraph("When wellness data sits across devices and apps, it is harder to know what context is available while you review a safety concern.") +
        paragraph("You need to know which signals are available, which permissions share them, and where the information stops.", "gps-empathy") +
        paragraph("MySentry adds supported critical health-reading alerts and wellness awareness, with trusted contacts and professional monitoring after an alert.") +
        paragraph("Supported changes may start a safety check. Not every health event is detected; this is not medical advice.") +
        paragraph("Your supported readings and configured alerts are part of one personal safety plan. Review what is available, choose your permissions and know the next step if an alert moves forward."),
      image: olderAdultWatch,
      imageAlt: "Older man checking his watch outdoors, reused from the seniors health-awareness section",
      cta: true,
    },
    {
      id: "health-how-it-works",
      heading: "Start with your usual readings.",
      tone: "soft",
      body:
        paragraph("MySentry brings supported signals from compatible devices, including heart rate, HRV, blood oxygen, and activity, into one personal safety workflow. Availability and timing depend on the device, settings, permissions, app state, and connectivity. The information is not medical advice, a diagnosis, or a prediction of an emergency.") +
        paragraph("Private wellness data is not continuously exposed to family members.") +
        paragraph("During a supported safety alert, permitted context may be available to the monitoring workflow when supported.") +
        paragraph("For wellness awareness, not diagnosis. Features depend on device support, region, connectivity and permissions. MySentry does not replace emergency services or medical advice.", "gps-note"),
      // The exact dealer-webinar health demo has not been recovered locally.
      // Keep the approved existing interface; never invent a demo or reference a missing src.
      image: wellnessScreen,
      imageAlt: "Existing MySentry wellness readings interface, not a diagnosis or a health-demo animation",
    },
    {
      id: "health-three-steps",
      eyebrow: "YOUR READINGS, YOUR CHECK, YOUR SAFETY PLAN",
      heading: "How critical readings can start a check.",
      body:
        steps([
          {
            title: "Start with your usual readings.",
            text: "A supported watch helps MySentry establish your usual resting heart-rate pattern.",
            image: olderAdultWatch,
            alt: "Older man checking his watch outdoors",
          },
          {
            title: "Check unusual changes.",
            text: "MySentry checks again when supported readings move far from your usual pattern.",
            image: wellnessScreen,
            alt: "MySentry wellness interface showing supported readings on a phone and watch",
          },
          {
            title: "Critical readings can start an alert.",
            text: "If supported readings remain critical, an alert can start a safety check, notify trusted contacts and reach professional monitoring.",
            image: safetyCheck,
            alt: "Existing MySentry Safety Check screen showing an alert-follow-up request to reply or call",
          },
        ]) +
        paragraph("Health readings support wellness awareness, not diagnosis. Detection, alert delivery, contact, escalation and emergency response are not guaranteed. Supported devices, settings, permissions, power, connectivity, region and service availability apply.", "gps-note"),
      cta: true,
    },
    {
      id: "health-after-alert",
      heading: "What happens after a critical alert?",
      tone: "soft",
      body:
        paragraph("24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.") +
        steps([
          {
            title: "An alert starts a safety check.",
            text: "A supported critical health reading, Panic Alarm or detected incident can start the alert process. Respond to the safety check if you can.",
            image: safetyCheck,
            alt: "MySentry Safety Check alert-follow-up screen, not a Panic trigger",
          },
          {
            title: "Your trusted contacts are notified.",
            text: "If the alert proceeds, the people you chose are notified. Keep their contact details current.",
            image: contactAlert,
            alt: "MySentry emergency contact alert screen with Respond and Not now options",
          },
          {
            title: "A professional can help coordinate assistance.",
            text: "A monitoring professional can review available alert details and help coordinate emergency assistance when appropriate.",
            image: monitoringStation,
            alt: "Illustrative professional monitoring agent at a monitoring station",
          },
        ]) +
        list([
          "A supported notification may prompt the user to review an available wellness signal.",
          "Private wellness data is not continuously exposed to family members.",
          "During a supported safety alert, permitted context may be available to the monitoring workflow when supported.",
          "Seek professional medical care for symptoms or health concerns and call emergency services for urgent medical needs.",
        ]) +
        paragraph("Alerts, contact and emergency response are not guaranteed. Keep devices charged and connected, with required permissions enabled. MySentry does not replace emergency services or medical advice. Call 911 or your local emergency number directly if you can.", "gps-note") +
        '<p><a class="gps-link" href="/features/24-7-professional-monitoring">Explore professional monitoring ↗</a></p>',
    },
    {
      id: "health-faq",
      heading: "Your health-monitoring questions.",
      body: faqs([
        {
          question: "Do I need to buy a smartwatch?",
          answer: "No. Start with your phone. A supported smartwatch can add features such as fall detection and health monitoring.",
        },
        {
          question: "Which wellness signals does MySentry show?",
          answer: "Depending on the supported device and permissions, available signals may include heart rate, HRV, blood oxygen, activity, and related wellness information. Confirm current device support before enrollment.",
        },
        {
          question: "Does MySentry diagnose a health condition?",
          answer: "No. MySentry is not a medical device and does not diagnose, predict, treat, cure, or prevent a condition.",
        },
        {
          question: "Do family members see my wellness data continuously?",
          answer: "No. MySentry does not describe continuous family access to private wellness data. Context sharing follows supported features, settings, permissions, and active workflows.",
        },
        {
          question: "What should I do about concerning symptoms or readings?",
          answer: "Contact a qualified healthcare professional. For urgent symptoms or an emergency, call 911 or local emergency services directly.",
        },
        {
          question: "What if my family misses the alert?",
          answer: "24/7 professional monitoring is included in all paid plans. A monitoring professional can review available alert details and help coordinate emergency assistance when appropriate. Contact and response are not guaranteed.",
        },
        {
          question: "Does MySentry replace 911?",
          answer: "No. MySentry does not replace emergency services or medical advice, and cannot guarantee detection, contact or rescue. Call 911 or your local emergency number directly if you are able.",
        },
      ]),
    },
    {
      id: "health-pricing",
      eyebrow: "MONITORING INCLUDED IN ALL PAID PLANS",
      heading: "Choose the plan that fits your life.",
      tone: "soft",
      body:
        monthlyPricingSummaryHtml() +
        paragraph("Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.") +
        paragraph("Watch hardware is sold separately. Supported features depend on devices, region, connectivity and permissions.", "gps-note") +
        '<p><a class="gps-link" href="/pricing">Compare Plans ↗</a></p>',
      cta: true,
    },
    {
      id: "health-close",
      heading: "Know the next step before you need it.",
      body:
        paragraph("A currently supported wearable, phone, and software configuration. Confirm exact eligibility before enrollment.") +
        paragraph("Enable only the wellness, notification, background, and safety permissions required for the features you choose.") +
        paragraph("Signal availability and alert-time context depend on the connected services, app state, and network connection.") +
        '<p><a class="gps-link" href="/integrations/apple-watch">Apple Watch Integration ↗</a> · <a class="gps-link" href="/integrations/samsung-galaxy-watch">Samsung Galaxy Watch Integration ↗</a></p>' +
        paragraph("Wellness information is informational and non-medical. Sharing follows user permissions and active safety workflows. MySentry is not a medical device, does not provide medical advice, and does not guarantee that every signal or concerning change will be identified.", "gps-note") +
        action(TRIAL_CTA),
    },
  ],
};

export default page;
