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

const womanCommuting = "/homepage-v14.20261203/woman-commuting-on-a-city-sidewalk.webp";
const wellness = "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp";
const contacts = "/nurses-v15.20261207/mysentry-emergency-contacts-interface-ac72569d.webp";
// Required private v2 GIF and exact PANIC JPG could not be retrieved.
// Their visual edits are held, without substitute screens or broken sources.
const meetSafe = "";
const panicTrigger = "";
// Actual alert-follow-up screen referenced by the approved homepage, not a Panic trigger.
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const contactAlert = "/homepage-v14.20261203/mysentry-emergency-contact-alert-screen-453w.webp";
const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const link = (text: string, href: string): string =>
  `<p><a class="gps-link" href="${escapeHtml(href)}">${escapeHtml(text)} ↗</a></p>`;
const card = (heading: string, text: string, image?: string, alt?: string, detailHtml = ""): string =>
  `<article>${image ? `<figure><img src="${escapeHtml(image)}" alt="${escapeHtml(alt || heading)}" loading="lazy" decoding="async"></figure>` : ""}<h3>${escapeHtml(heading)}</h3>${paragraph(text)}${detailHtml}</article>`;

const page: ApprovedPage = {
  path: "/females",
  eyebrow: "Your health. Your plans. Your people.",
  headline: "Out on your own. Not without backup.",
  intro: "A morning run, a late shift, a ride home. Start with supported critical health readings and wellness awareness, with personal alerts and trusted contacts in the same app.",
  heroImage: womanCommuting,
  heroAlt: "Woman commuting on a city sidewalk",
  heroKind: "photo",
  heroNote: "7-day free trial. No credit card needed. Cancel anytime.",
  cta: TRIAL_CTA,
  pricing: true,
  boundaries: BOUNDARIES,
  sections: [
    {
      id: "women-moments",
      eyebrow: "THE MOMENTS BETWEEN YOUR PLANS",
      heading: "When you are the only one there.",
      body:
        paragraph("A late shift, a solo trip or a first meeting. Set a check-in before you leave and keep supported Panic controls close.") +
        `<div class="gps-setup">${[
          card(
            "Work ends. The walk home is still ahead.",
            "Your colleagues have left, and you are heading out on your own.",
            "/homepage-v14.20261203/home-health-nurse-in-navy-scrubs-outside-a-residence.webp",
            "Nurse in navy scrubs standing outside a residence",
          ),
          card(
            "On a solo trip",
            "You want someone you trust to know your plan before you leave.",
            womanCommuting,
            "Woman commuting on a city sidewalk",
          ),
          card(
            "Meeting someone new",
            "Choose your contacts and configure a Safety Check before a date or meeting. If a check-in remains unresolved, notifications follow your configured alert process, subject to permissions and connection.",
            "/images/challenge-female-dating-800w.jpg",
            "Illustrative photo for planning a check-in before meeting someone new",
          ),
          card(
            "The drive home",
            "The route is unfamiliar. Plan a Safety Check for an unfamiliar route and keep supported Panic Alarm controls within reach. Share only the trip context you permit. Features depend on your device, settings, region, and connection.",
            "/images/challenge-female-rideshare-800w.jpg",
            "Woman in a car looking at her smartwatch",
          ),
        ].join("")}</div>` +
        paragraph("You have enough to think about. A check-in plan should fit around your day.", "gps-empathy") +
        paragraph("Choose the setup for your next outing. These examples supplement your own judgment, local support, and direct emergency options.", "gps-note"),
      cta: true,
    },
    {
      id: "women-health-first",
      eyebrow: "START WITH YOUR WELLBEING",
      heading: "A moment for your health. Before the next thing.",
      tone: "soft",
      body:
        paragraph("Start with supported critical health readings and wellness awareness.") +
        paragraph("MySentry brings supported critical health readings, personal alerts, trusted contacts and 24/7 professional monitoring into one connected service. Start with your wellbeing before your next run, shift, or ride home.") +
        paragraph("MySentry learns your usual resting heart rate from a supported watch. When a reading stays critical and you do not respond to the check, MySentry alerts your trusted contacts and 24/7 professional monitoring.") +
        paragraph("Available readings depend on your device, region, settings, permissions, and connection. Private wellness information remains restricted. MySentry does not diagnose conditions or replace medical advice. If you feel unwell, seek appropriate care rather than relying on an app reading.", "gps-note") +
        paragraph("Health readings support wellness awareness, not diagnosis.", "gps-note") +
        link("See supported health features", "/features/health-monitoring"),
      image: wellness,
      imageAlt: "MySentry wellness readings on a phone and compatible watch",
    },
    {
      id: "women-tools",
      eyebrow: "FOR THE MOMENT YOU ARE IN",
      heading: "Keep the run. Make the meeting. Plan the check-in.",
      body:
        `<div class="gps-setup">${[
          card(
            "MeetSafe: before a late shift, solo trip or meeting",
            "Before a date, ride or client visit, set your check-in. An unresolved check follows your configured alert plan. Keep permissions and connection in place.",
            meetSafe,
            "Existing MySentry MeetSafe scheduling and safety confirmation screen",
            link("Explore MeetSafe", "/features/safety-check-in-app"),
          ),
          // Webinar Automated Call animation is not available locally. No invented visual or broken video source.
          card(
            "Automated Call: a reason to leave",
            "Set up an automated call as an exit prompt when a situation feels uncomfortable.",
            undefined,
            undefined,
            paragraph("An Automated Call may help you create a reason to leave. It is not an emergency service, does not contact others automatically, and should not replace calling local emergency services when needed.", "gps-note") +
            paragraph("Do not rely on a guaranteed time. Availability and behavior can depend on device support, app state, notification settings, operating system behavior, plan, and other conditions.", "gps-note") +
            link("Explore Automated Call", "/features/automated-call"),
          ),
          card(
            "Panic Alarm: when a situation feels wrong",
            "Raise a Panic Alarm by voice, watch tap or phone. Your trusted contacts and 24/7 professional monitoring are alerted together.",
            panicTrigger,
            "MySentry app home screen with the big red PANIC button",
            paragraph("You have 10 seconds to cancel an accidental in-app alarm.") +
            paragraph("Use a supported, configured control to start an alert if a situation feels wrong. Delivery depends on permissions and connectivity.", "gps-note") +
            link("Explore Panic Alarm", "/features/panic-button-app"),
          ),
          card(
            "Safety Check: when someone is not answering",
            "Send a Safety Check to a chosen contact when a call goes unanswered. Both people need active registered accounts. Sound and delivery depend on recipient settings and connection. An unanswered contact check does not automatically call professional monitoring.",
            undefined,
            undefined,
            link("Review contact setup", "/features/emergency-contacts"),
          ),
        ].join("")}</div>` +
        paragraph("A scheduled check-in and a Safety Check sent to a contact are different workflows. Keep a direct way to contact emergency services when it is safe and appropriate.", "gps-note"),
      cta: true,
    },
    {
      id: "women-alert-response",
      eyebrow: "WHAT HAPPENS AFTER AN ALERT",
      heading: "A check-in. Then the next right step.",
      tone: "soft",
      body:
        paragraph("24/7 professional monitoring is provided by Rapid Response Monitoring and included in all paid plans.") +
        steps([
          {
            title: "An alert starts a safety check.",
            text: "Raise a Panic Alarm, or use supported-device detection. Follow the safety check on your device.",
            image: safetyCheck,
            alt: "Existing MySentry Safety Check screen illustrating alert follow-up, not a monitoring dashboard or Panic trigger",
          },
          {
            title: "Your trusted people are notified.",
            text: "Your configured contacts receive the alert and available incident details.",
            image: contactAlert,
            alt: "MySentry emergency contact alert screen",
          },
          {
            title: "A person can review the details.",
            text: "A monitoring professional can review details and help coordinate emergency assistance when appropriate.",
            image: monitoringStation,
            alt: "Illustrative professional monitoring agent at a monitoring station",
          },
        ]) +
        paragraph("An alert does not guarantee detection, delivery, contact, dispatch, or arrival. MySentry does not replace emergency services or medical advice. In an emergency, call 911 or local emergency services directly if safe and able.", "gps-note"),
      cta: true,
    },
    {
      id: "women-setup",
      eyebrow: "BEFORE YOU HEAD OUT",
      heading: "Make a plan you can use.",
      body:
        steps([
          {
            title: "Get MySentry",
            text: "Download the app. Confirm device and regional support, then review the permissions you want to allow.",
            image: wellness,
            alt: "Existing MySentry wellness readings on a phone and watch",
          },
          {
            title: "Choose your contacts",
            text: "Agree on a check-in and what your trusted contacts should do if they receive an alert.",
            image: contacts,
            alt: "MySentry emergency contacts interface",
          },
          {
            title: "Check before you go",
            text: "Review supported readings, set your Safety Check, and check battery and connectivity. Keep a direct way to reach emergency services if the app is unavailable.",
            image: meetSafe,
            alt: "Existing MySentry MeetSafe scheduling and safety confirmation screen",
          },
        ]) +
        paragraph("Your readings in view. Your contacts chosen. A check-in planned before you go.") +
        paragraph("Support for your safety plan, not a guarantee of safety.", "gps-note") +
        link("Read the setup guide", "/how-it-works"),
      cta: true,
    },
    {
      id: "women-pricing",
      eyebrow: "FOR YOU, OR YOU AND YOUR PEOPLE",
      heading: "Your next outing, with a plan.",
      tone: "soft",
      body:
        monthlyPricingSummaryHtml() +
        paragraph("Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.") +
        paragraph("Feature availability depends on supported devices, region, connectivity, and permissions.", "gps-note") +
        link("Compare plan details", "/pricing#pricing-plans"),
      cta: true,
    },
    {
      id: "women-faq-close",
      heading: "Your questions. Answered.",
      body:
        faqs([
          {
            question: "Why not just use my phone’s SOS?",
            answer: "Keep using it. MySentry adds scheduled check-ins, alerts to your trusted people, shared incident details and professional monitoring to your safety plan.",
          },
          {
            question: "What if I can’t reach my phone?",
            answer: "Set up a voice command or use a compatible watch to start a Panic Alarm. With enabled fall or crash detection on supported devices, or a missed MeetSafe check-in, an alert may move forward when you cannot answer. Not every event is detected; connectivity and permissions are required. MySentry does not detect aggression automatically.",
          },
          {
            question: "Who gets my alert?",
            answer: "An alert can start a safety check, then notify up to five emergency contacts you choose. 24/7 professional monitoring is included in all paid plans. A professional can review available location and permitted incident details and help coordinate emergency assistance when appropriate.",
          },
          {
            question: "What does Automated Call do?",
            answer: "It makes a scheduled pretend incoming call, so you have a natural reason to leave an uncomfortable moment. It is not an emergency call.",
          },
          {
            question: "Does a missed check-in guarantee emergency services?",
            answer: "No. Alert delivery, monitoring contact, escalation, emergency-service response, and arrival depend on the circumstances and are not guaranteed.",
          },
          {
            question: "Do I need to buy a watch?",
            answer: "No. Get started with your compatible phone. A supported device is required for available wellness readings and fall detection. Check device and region support, connectivity, settings and permissions; not every event is detected.",
          },
          {
            question: "What does Family GPS show?",
            answer: "Family GPS shows the most recently reported location, not a continuous live feed. The Family Admin manages shared zones and assigns members. An assigned child's available location is shared automatically without separate in-app zone approval. Background location permission, operating-system controls and connectivity still apply. GPS crossings do not activate Panic, emergency dispatch or monitoring.",
          },
          {
            question: "Can I use this during patient visits?",
            answer: "For your own wellbeing and safety, where your workplace permits it. MySentry is not for monitoring patients or accessing patient health data. Manage camera and microphone permissions, avoid sharing patient information, and follow your employer’s safety and privacy rules.",
          },
          {
            question: "How do I get started on my phone?",
            answer: "Install the app, then review the plan and trial terms at signup. Opening this page or tapping the link does not activate a trial.",
          },
        ]) +
        link("Read our privacy policy", "/privacy") +
        link("Explore Family GPS", "/features/family-gps") +
        link("Read detection limits", "/guides/wearable-fall-detection-limitations") +
        link("Read the Shift Checklist", "/guides/night-shift-nurse-safety-checklist") +
        paragraph("A general overview from MySentry's official YouTube channel, not a testimonial or a women-specific case study.") +
        '<p><a class="gps-link" href="https://www.youtube.com/watch?v=7eT5sQQgsm8" target="_blank" rel="noopener noreferrer">Watch the MySentry explainer ↗</a></p>' +
        `<h3>${escapeHtml("Your next outing, with a plan.")}</h3>` +
        paragraph("Your readings in view. Your contacts chosen. A check-in planned before you go.") +
        action(TRIAL_CTA),
    },
  ],
};

export default page;
