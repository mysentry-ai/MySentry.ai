import {
  action,
  BOUNDARIES,
  escapeHtml,
  steps,
  TRIAL_CTA,
  type ApprovedPage,
} from "./template";
import { getPlanSignupUrl, type SignupPlanType } from "../plan-signup";

const TRIAL_TERMS =
  "Your free trial ends after seven days without a charge. Choose a paid plan to continue. Cancel anytime.";

// Descriptions and included lists copied word-for-word from the approved homepage.
// The once-at-top all-paid-plans statement does not replace either included list.
const plans = [
  {
    id: "individual" as const,
    name: "Individual",
    description: "For you",
    monthlyRegular: "$15",
    monthlySale: "$10",
    annualRegular: "$144",
    annualSale: "$120",
    included: [
      "Critical health readings on supported devices",
      "Up to 5 trusted contacts",
      "Supported safety and wellness features",
      "24/7 professional monitoring",
    ],
  },
  {
    id: "family" as const,
    name: "Family",
    description: "For the whole family",
    monthlyRegular: "$30",
    monthlySale: "$20",
    annualRegular: "$288",
    annualSale: "$240",
    included: [
      "You plus up to 5 loved ones, 6 people total",
      "Personal safety features for the family",
      "Family GPS and shared zones",
      "Arrival and departure alerts",
      "Family admin and parental controls",
      "24/7 professional monitoring included",
    ],
  },
];

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;

const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;

function planSignupActions(plan: SignupPlanType, name: string): string {
  return `<div class="approved-pricing-actions" aria-label="${escapeHtml(name)} signup options">${(["monthly", "yearly"] as const).map(billing => `<a class="gps-button" data-plan-signup="${plan}" data-billing-cycle="${billing}" href="${getPlanSignupUrl(plan, billing)}" target="_blank" rel="noopener noreferrer" aria-label="Choose ${escapeHtml(name)} ${billing} plan">Choose ${billing} <span aria-hidden="true">↗</span></a>`).join("")}</div>`;
}

function planCards(): string {
  return `<style>
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin:28px 0}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card{display:flex;flex-direction:column;min-width:0;padding:28px;border:1px solid #c4dfd0;border-radius:24px;background:#fff}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card h3{margin:0 0 12px;color:#004f7b;font-size:28px}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card dl{margin:20px 0}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card dt{font-weight:700;margin-top:16px}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card dd{margin:6px 0;line-height:1.7}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card strong{font-size:28px;color:#004f7b}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card del{color:#526474}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card ul{padding-left:22px;margin:0 0 24px}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card li{margin:10px 0}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:auto}
  .approved-website-page[data-approved-page="/pricing"] .approved-pricing-card .gps-button{align-self:flex-start;margin-top:0;white-space:nowrap}
  @media(max-width:680px){.approved-website-page[data-approved-page="/pricing"] .approved-pricing-grid{grid-template-columns:1fr}.approved-website-page[data-approved-page="/pricing"] .approved-pricing-card{padding:22px}}
  </style><div class="approved-pricing-grid" aria-label="Individual and Family plans">${plans
    .map(
      (plan) => `<article class="approved-pricing-card" aria-labelledby="${plan.id}-plan-title">
        <p class="gps-kicker">${escapeHtml(plan.description)}</p>
        <h3 id="${plan.id}-plan-title">${escapeHtml(plan.name)}</h3>
        <dl>
          <dt>${escapeHtml(plan.name)}</dt>
          <dd><strong>${plan.monthlySale}</strong>/month until December 31 (regular <del aria-label="Regular monthly price ${plan.monthlyRegular}">${plan.monthlyRegular}</del>).</dd>
          <dt>Yearly</dt>
          <dd><strong>${plan.annualSale}</strong> (regular <del aria-label="Regular yearly price ${plan.annualRegular}">${plan.annualRegular}</del>).</dd>
          <dd>Discounted yearly price, billed annually.</dd>
        </dl>
        ${list(plan.included)}
        ${planSignupActions(plan.id, plan.name)}
      </article>`,
    )
    .join("")}</div>`;
}

const page: ApprovedPage = {
  path: "/pricing",
  eyebrow: "Individual and Family plans",
  headline: "Health first. One safety plan for your people.",
  intro:
    "24/7 professional monitoring included in all paid plans. 7-day free trial, cancel anytime.",
  heroImage:
    "/homepage-v14.20261203/family-relaxing-together-at-home.webp",
  heroAlt: "Family relaxing together at home",
  heroKind: "photo",
  heroNote: "7-day free trial. No credit card needed. Cancel anytime.",
  cta: TRIAL_CTA,
  boundaries:
    BOUNDARIES +
    "Escalation to 911 follows verification and the applicable response process. In an emergency, call 911 or local emergency services directly.",
  sections: [
    {
      id: "pricing-story",
      eyebrow: "01 / A plan for the unexpected",
      heading: "What if you can't call for help?",
      body:
        paragraph(
          "Mom feels unwell, and she is home alone. Who knows when she needs support?",
        ) +
        paragraph(
          "You deserve to live independently, with a way to reach help when it matters.",
        ) +
        `<h3>Notice critical readings. Know the next step.</h3>` +
        paragraph(
          "MySentry learns your usual resting heart rate from a supported watch. When a reading stays critical and you do not respond to the check, MySentry alerts your trusted contacts and 24/7 professional monitoring.",
        ) +
        paragraph(
          "",
          "gps-note",
        ),
      image:
        "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp",
      imageAlt: "MySentry wellness monitoring interface",
      cta: true,
    },
    {
      id: "pricing-plans",
      eyebrow: "02 / Simple choices",
      heading: "A safety plan for the people who matter.",
      body:
        paragraph(
          "Choose the coverage that fits your life. Try MySentry free for 7 days.",
        ) +
        planCards() +
        paragraph(TRIAL_TERMS, "gps-trial") +
        paragraph(
          "Watch hardware is sold separately.",
          "gps-note",
        ) +
        paragraph(
          "Family GPS requires the Family Plan, for you plus up to 5 loved ones, 6 people total. Only the Family Admin manages shared zones and assignments. An assigned child's available location is shared automatically, subject to phone permissions and connectivity. Detected place crossings do not activate Panic, emergency dispatch, monitoring or Ring cameras.",
          "gps-note",
        ) +
        `<p><a href="/features/family-gps">See Family GPS setup and permissions ↗</a></p>`,
      tone: "soft",
    },
    {
      id: "pricing-setup",
      eyebrow: "03 / Getting started",
      heading: "Make the plan together.",
      body: steps([
        {
          title: "Get the app.",
          text: "Download MySentry and create your account. Review feature availability for your device and region.",
        },
        {
          title: "Choose your people.",
          text: "Choose up to five emergency contacts. Confirm their details and agree on what to do if an alert arrives.",
        },
        {
          title: "Check your setup.",
          text: "Connect a supported watch, enable the features and permissions you choose, and keep devices charged and connected. Call local emergency services directly when you can.",
        },
      ]),
      image: "/nurses-v15.20261207/mysentry-emergency-contacts-interface-ac72569d.webp",
      imageAlt: "MySentry emergency contacts interface",
      cta: true,
    },
    {
      id: "pricing-result",
      eyebrow: "04 / Your safety plan",
      heading: "Keep living your life. Have a plan for help.",
      body:
        paragraph(
          "Start the 7-day free trial, then set up supported health alerts and a safety plan together. Cancel anytime.",
        ) +
        paragraph(
          "",
          "gps-note",
        ),
      image: "/family-v4/safety-check-mockup.d77e070d7c15.webp",
      imageAlt: "MySentry Safety Check screen, not a Panic trigger",
    },
    {
      id: "pricing-ring-offer",
      eyebrow: "05 / Separate Ring offer",
      heading: "A separate Ring offer.",
      body:
        paragraph(
          "$4.99/month per device through the Ring App Store. This is a separate Ring offer, not the Individual or Family service plan.",
        ) +
        list([
          "Share Ring camera footage during a Panic Alarm",
          "Share available emergency location",
          "Get 24/7 professional monitoring support",
        ]) +
        paragraph(
          "Only Amazon Ring subscribers can share compatible Ring camera footage during a Panic Alarm. Ring and MySentry subscriptions have separate billing and terms. See the Ring App Store for the current offer.",
          "gps-note",
        ) +
        action({
          text: "Subscribe on the Ring App Store",
          href: "https://ring.com/appstore/mysentry?q=mysen",
        }),
      image:
        "/homepage-v14.20261203/official-mysentry-ring-camera-and-location-screens-546w.webp",
      imageAlt: "Existing Ring App Store listing for MySentry and its separate offer",
      tone: "soft",
    },
    {
      id: "pricing-trial",
      eyebrow: "06 / Your next step",
      heading: "Try it without a commitment.",
      body: paragraph(TRIAL_TERMS) + paragraph("Ring offers have separate terms.", "gps-note"),
      cta: true,
    },
  ],
};

export default page;
