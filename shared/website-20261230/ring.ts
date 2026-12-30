import { monthlyPricingSummaryHtml } from "../monthly-pricing-html";
import {
  action,
  BOUNDARIES,
  escapeHtml,
  faqs,
  steps,
  type ApprovedPage,
} from "./template";

const ringAction = {
  text: "Explore MySentry on the Ring App Store",
  href: "https://ring.com/appstore/mysentry?q=mysen",
};

// The families page's real app composition shows both location and Ring camera context.
const ringCameraAndLocation = "/family-v4/ring-camera-mockup.a24574e12d17.webp";
// Despite its filename, this existing homepage image is the Ring App Store listing.
const ringListing = "/homepage-v14.20261203/official-mysentry-ring-camera-and-location-screens-546w.webp";
// Existing real screen referenced by the approved homepage's monitoring card.
// Use only for alert follow-up, never as a Panic trigger or monitoring dashboard.
const safetyCheck = "/family-v4/safety-check-mockup.d77e070d7c15.webp";
const contactAlert = "/homepage-v14.20261203/mysentry-emergency-contact-alert-screen-453w.webp";
const monitoringStation = "/how-it-works-v14.20261204/monitoring-station-v8.webp";

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

const page: ApprovedPage = {
  path: "/integrations/ring",
  eyebrow: "MYSENTRY + AMAZON RING",
  headline: "Ring protects your home. Who protects your family?",
  intro: "MySentry extends your safety plan beyond the front door. During a Panic Alarm, available live footage from compatible Ring cameras can provide additional context when permitted.",
  heroImage: ringCameraAndLocation,
  heroAlt: "Existing MySentry app screens showing available location and an example compatible Ring camera view during an emergency",
  heroKind: "screen",
  heroNote: escapeHtml("Ring enrollment and billing are separate from regular MySentry plans. Camera context requires a compatible camera and permission."),
  cta: ringAction,
  boundaries: BOUNDARIES,
  sections: [
    {
      id: "ring-beyond-the-front-door",
      eyebrow: "BEYOND THE CAMERA VIEW",
      heading: "Your wellbeing matters beyond the camera view.",
      body:
        paragraph("Your evening walk leaves the camera view. A bathroom fall or garage injury happens out of sight, with the phone out of reach. An alarm starts, but you cannot explain where you are or what happened.") +
        paragraph("A camera cannot show how you feel on a walk or during an afternoon at home. You want to keep your routines without asking family to watch every move.", "gps-empathy") +
        paragraph("Start with supported critical health readings and wellness awareness. Add Panic, supported fall and crash detection, Family GPS and a plan for who follows up after an alert.") +
        paragraph("MySentry connects supported alerts, chosen contacts and paid-plan professional monitoring. Review is incident-based, not continuous surveillance.") +
        paragraph("Available readings depend on the device and permissions. Wellness context is not diagnosis or medical advice, and it cannot identify every health concern. Keep your usual care and emergency plans.", "gps-note"),
      image: "/images/happy-senior-watch-800w.jpg",
      imageAlt: "An older man checking his watch outdoors, illustrating everyday routines rather than a customer testimonial",
      cta: true,
    },
    {
      id: "ring-alert-steps",
      eyebrow: "ALERT, CONTACTS, PROFESSIONAL REVIEW",
      heading: "Know what happens after an alert.",
      tone: "soft",
      body:
        steps([
          {
            title: "An alert starts a safety check.",
            text: "Raise a Panic Alarm, or use supported-device detection. Follow the safety check on your device.",
            image: safetyCheck,
            alt: "Existing MySentry Safety Check screen showing alert follow-up and a request to reply or call, not a Panic trigger",
          },
          {
            title: "Your trusted people are notified.",
            text: "Your configured contacts receive the alert and available incident details.",
            image: contactAlert,
            alt: "Existing MySentry emergency contact alert screen with response options",
          },
          {
            title: "A person can review the details.",
            text: "A monitoring professional can review details and help coordinate emergency assistance when appropriate.",
            image: monitoringStation,
            alt: "Existing professional monitoring station photo illustrating professional review",
          },
        ]) +
        paragraph("A monitoring professional at Rapid Response Monitoring reviews supported details and helps coordinate emergency assistance when appropriate. Included in all paid plans.") +
        paragraph("24/7 professional monitoring is included in all paid plans. Device, region, connectivity and permission limits apply. MySentry does not replace emergency services or medical advice. Call emergency services first when safe and able.", "gps-note"),
      cta: true,
    },
    {
      id: "ring-permitted-camera-context",
      heading: "Ring adds context, not detection",
      body:
        paragraph("Compatible linked Ring cameras may add permitted context for authorized responders during a supported active Panic. No off-camera footage or camera-event escalation. Detection, contact and rescue are not guaranteed.") +
        list([
          "Location.",
          "Phone battery level.",
          "Live audio and video only when enabled and permitted.",
          "Compatible Ring camera footage during a Panic Alarm.",
        ]) +
        paragraph("Only Amazon Ring subscribers can share compatible Ring camera footage during a Panic Alarm.") +
        paragraph("Review is incident-based, not continuous surveillance.") +
        paragraph("Assigned children share available location automatically, subject to phone permissions and connectivity. GPS does not trigger Panic, 911, professional monitoring or Ring.", "gps-note") +
        '<p><a class="gps-link" href="/privacy">Read our privacy policy ↗</a> · <a class="gps-link" href="/terms">Read our terms ↗</a></p>',
      image: ringCameraAndLocation,
      imageAlt: "Existing MySentry location and compatible Ring camera screens; example context, not a testimonial or a guarantee of footage",
    },
    {
      id: "ring-separate-offer",
      eyebrow: "AVAILABLE ON THE RING APP STORE",
      heading: "A separate Ring offer.",
      tone: "soft",
      body:
        paragraph("$4.99/month per device through the Ring App Store. This is a separate Ring offer, not the Individual or Family service plan.") +
        paragraph("Only Amazon Ring subscribers can share compatible Ring camera footage during a Panic Alarm. Ring and MySentry subscriptions have separate billing and terms. See the Ring App Store for the current offer.", "gps-note") +
        paragraph("Ring's $4.99/month per device offer is separate from these MySentry service plans. Review the Ring listing for that offer's billing, eligibility and subscription terms. Cancelling one subscription does not cancel the other.") +
        `<h3>${escapeHtml("MySentry service plans are separate.")}</h3>` +
        monthlyPricingSummaryHtml() +
        paragraph("Features and response remain subject to supported devices, region, settings, permissions and connectivity. Opening the download page does not activate a trial.", "gps-note"),
      image: ringListing,
      imageAlt: "Existing Ring App Store search listing for MySentry showing the separate $4.99/month offer",
    },
    {
      id: "ring-faq-and-close",
      heading: "Your Ring questions.",
      body:
        faqs([
          {
            question: "What does health and wellness awareness mean?",
            answer: "MySentry uses supported critical health readings for informational wellness context on compatible setups. A concern may continue a configured alert workflow when confirmation conditions are met. Readings and availability depend on the device, settings and permissions. This is not diagnosis, medical advice or a guarantee that a health concern will be detected.",
          },
          {
            question: "Does Ring detect falls or crashes?",
            answer: "No. Supported MySentry devices provide those checks. Ring adds permitted context during a supported active Panic, not automatic fall or crash detection.",
          },
          {
            question: "Does this replace emergency services or native SOS?",
            answer: "No. Call emergency services first when safe and able. Supported native Apple and Galaxy SOS remain independent of MySentry. Alert delivery, contact, dispatch and arrival are not guaranteed.",
          },
          {
            question: "Is Family GPS available?",
            answer: "Family Plan GPS shows last reported location and update time, not proof of safety. Family Admin manages zones, assignments and events. Recognized crossings after activation send non-emergency notifications. Assigned children share without in-app acceptance; adult account permissions, OS permissions and connectivity apply. GPS never triggers Panic, 911, monitoring or Ring.",
          },
          {
            question: "What setup does my household need?",
            answer: "Check supported devices, regional availability, permissions, connectivity and settings before use. Agree trusted-contact roles and keep a direct emergency option. MySentry is supplemental; Ikarya Watch is Coming Soon.",
          },
          {
            question: "How much are the MySentry service plans?",
            answer: "Individual is $10/month (regular $15/month; 33% off until December 31) or $120/year (regular $144/year). Family is $20/month (regular $30/month; 33% off until December 31) or $240/year (regular $288/year) for you plus up to 5 loved ones, 6 people total. 24/7 professional monitoring is included in all paid plans. A 7-day free trial is available. Cancel anytime. Device, region, connectivity and permission limits apply.",
          },
          {
            question: "Is the Ring offer the same as a MySentry service plan?",
            answer: "No. Ring's $4.99/month per device offer is separate from the Individual and Family service plans. Review its current terms in the Ring listing. Ring and MySentry subscriptions are independent; cancelling one does not cancel the other.",
          },
        ]) +
        `<h3>${escapeHtml("Keep your routines. Prepare your backup.")}</h3>` +
        paragraph("Start with your wellbeing, choose trusted contacts and make a practical plan for time at home or out walking.") +
        paragraph("Make room for evening walks and time alone at home, with contact roles agreed in advance. Review the Ring listing and its terms; direct plans are a separate option.") +
        action(ringAction),
      image: "/images/happy-senior-hiking-800w.jpg",
      imageAlt: "Friends enjoying a woodland walk, illustrating everyday routines rather than a customer story",
    },
  ],
};

export default page;
