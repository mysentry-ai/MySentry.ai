import type { ApprovedPage } from "./template";
import { action, escapeHtml, faqs, steps } from "./template";
import { monthlyPricingSummaryHtml } from "../monthly-pricing-html";

const partnerAction = { text: "Become a partner", href: "#partner-close" };
const emailAction = { text: "Become a partner", href: "mailto:lynn.sarni@rrms.com" };
const paragraph = (text: string) => `<p>${escapeHtml(text)}</p>`;
const heading = (text: string) => `<h3>${escapeHtml(text)}</h3>`;

const assets = {
  monitoring: "/how-it-works-v14.20261204/monitoring-station-v8.webp",
  fall: "/seniors-v6/fall-response-7s.348e027a7f24.mp4",
  fallPoster: "/seniors-v6/fall-response-poster.0d7d0961cfa1.png",
  wellness: "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp",
  portal: "/how-it-works-v14.20261204/partner-portal-v8.webp",
  familyGps: "/family-gps-homezone-960.cd859cea37e9.webp",
  meetSafe: "/how-it-works-v14.20261204/visual-7f7041c10f1a.webp",
};

// Keep the current shared sale figures, without promoting the unrelated Ring offer.
const currentPlanOffers = monthlyPricingSummaryHtml().replace(
  "<p>Ring $4.99/month per device is a separate Ring offer.</p>",
  "",
);

const moneyStatements = [
  "Add 100 Family plans a month: household commissions grow by $750 a month and reach $9,000 a month in month 12.",
  "Add 2 employers of 100 workers a month: commercial commissions grow by $400 a month and reach $4,800 a month in month 12.",
  "Together that is $13,800 a month in month 12, and $89,700 across year one.",
  "Sell nothing new in year two and let the book renew, and the same accounts pay $13,800 a month, $165,600 across the year.",
  "At 90 percent retention, year two pays $12,420 a month, $149,040 across the year.",
];

// Seven page sections including the hero: story, service, three steps, money,
// support + first ten calls, and FAQ + close. Approved copy is not rewritten.
const page: ApprovedPage = {
  path: "/partners",
  eyebrow: "FOR SECURITY DEALERS AND MONITORING PARTNERS",
  headline: "From securing properties to protecting people.",
  intro: "You protect their homes and buildings. MySentry protects the families and employees inside and outside them, on the phones and watches they already carry, with 24/7 professional monitoring from Rapid Response.",
  heroImage: assets.monitoring,
  heroAlt: "Illustrative professional monitoring agent at a monitoring station",
  heroKind: "photo",
  heroNote: `Questions first? Email Lynn Sarni at <a href="mailto:lynn.sarni@rrms.com">lynn.sarni@rrms.com</a>`,
  cta: partnerAction,
  sections: [
    {
      id: "partner-story",
      eyebrow: "Illustrative customer story",
      heading: "Her house is protected. She is not.",
      body: paragraph("Meet Margaret, 74. She is one of your monitored customers. Her alarm is set and her house is covered. Then she walks out of her front door, and the coverage stops. One afternoon she falls and cannot respond. Her watch detects the fall. MySentry starts a safety check, then sends a Panic Alarm to Rapid Response and her chosen contacts at the same time, with her location, her phone battery level and, when she allows it, live audio and video. Rapid Response reviews the alarm and contacts local emergency services when appropriate. Margaret never had to say a word. Your customers already trust you with their homes. MySentry lets you protect the people inside them, everywhere they go.")
        + `<p class="gps-note">${escapeHtml("Features need compatible devices, permissions and a connection. Wellness readings are not a diagnosis. Detection and emergency response are not guaranteed.")}</p>`,
      video: assets.fall,
      poster: assets.fallPoster,
      imageAlt: "Existing illustrated fall-alert sequence from the seniors page",
      cta: true,
    },
    {
      id: "partner-service",
      heading: "One service. Hardware your customers already own.",
      body: paragraph("MySentry is personal safety, health monitoring and Family GPS on a phone and smartwatch: critical health readings and alerts first, a panic alarm by voice, watch tap or phone, supported fall and crash detection, and 24/7 professional monitoring provided by Rapid Response Monitoring. No new panel to install. No truck roll for the core service.")
        + `<p class="gps-note">${escapeHtml("Illustrative regular-price scenario: the $15 Individual plan, $30 Family plan and $8 employer price below are the example's regular-price basis, not the current public sale offers.")}</p>`
        + `<div class="gps-setup">`
        + `<article>${heading("For households")}${paragraph("A Family plan covers up to six people. An Individual plan, $15 a month, fits customers who live alone, like Margaret.")}</article>`
        + `<article>${heading("For employers")}${paragraph("A license for each participating worker. Employers pay per worker per month, $8 in the example below. Lone workers get MeetSafe check-ins and a panic alarm that reaches the monitoring team.")}</article>`
        + `</div>`
        + heading("Current public plan offers")
        + currentPlanOffers,
      image: assets.wellness,
      imageAlt: "MySentry wellness readings on a phone and compatible watch",
      tone: "soft",
    },
    {
      id: "partner-steps",
      heading: "Selling MySentry, in three steps.",
      body: steps([
        {
          title: "Try it yourself.",
          text: "Start the 7-day free trial. No credit card needed.",
          image: assets.wellness,
          alt: "MySentry wellness monitoring interface to explore during the trial",
        },
        {
          title: "Enroll from your dashboard.",
          text: "Share your unique QR code or coupon code, assign licenses and track activations. MySentry bills your customers automatically.",
          image: assets.portal,
          alt: "MySentry partner portal dashboard screenshot with invitation details hidden",
        },
        {
          title: "Earn every month.",
          text: "You earn 25 percent of qualifying payments, paid monthly, for as long as your customers stay.",
          image: assets.familyGps,
          alt: "MySentry Family GPS Home zone screen, a service for household customers",
        },
      ]),
      cta: true,
    },
    {
      id: "partner-money",
      eyebrow: "Illustrative regular-price scenario",
      heading: "The simple money picture.",
      body: paragraph("Every Family plan pays you $7.50 a month, 25 percent of $30. Every paid worker license pays you $2 a month, 25 percent of the $8 employer price.")
        + `<table class="gps-table"><caption>${escapeHtml("Illustrative regular-price scenario")}</caption><thead><tr><th scope="col">${escapeHtml("Scenario")}</th></tr></thead><tbody>`
        + moneyStatements.map(text => `<tr><td>${escapeHtml(text)}</td></tr>`).join("")
        + `</tbody></table>`
        + `<p class="gps-note">${escapeHtml("Illustrative gross commissions before costs. Your agreement sets the rates.")}</p>`
        + `<p class="gps-note">${escapeHtml("Commissions are paid monthly. Check how discounts, annual plans and cancellations, including refunds, affect the amount before you quote a margin.")}</p>`,
      tone: "soft",
    },
    {
      id: "partner-support",
      heading: "We set you up to sell it.",
      body: `<ul>` + [
        "One training session of about 60 minutes, and we practice your first demo with you.",
        "A demo account, so your reps can rehearse a missed check-in without creating a real alarm.",
        "Co-marketing: use our product demos and brand assets, and plan a joint campaign with us.",
        "We help your customers finish signing up when they get stuck.",
      ].map(text => `<li>${escapeHtml(text)}</li>`).join("") + `</ul>`
        + heading("Your first ten calls.")
        + steps([
          {
            title: "Call five families with teens",
            text: "and show them the Family GPS alert that lands when their teen arrives home.",
            image: assets.familyGps,
            alt: "Existing MySentry Family GPS Home zone screen",
          },
          {
            title: "Call five businesses with lone workers",
            text: "and show them what happens when a worker misses a MeetSafe check-in.",
            image: assets.meetSafe,
            alt: "Existing MySentry MeetSafe scheduling and safety confirmation screens",
          },
          {
            title: "Offer each one a 7-day trial with your dealer QR code,",
            text: "and call back on day six.",
            image: assets.portal,
            alt: "Existing MySentry partner portal with invitation details hidden",
          },
        ]),
    },
    {
      id: "partner-faq-and-close",
      heading: "Dealer FAQ",
      body: faqs([
        {
          question: "Do I have to buy inventory or send a technician to every home?",
          answer: "No. There is no upfront dealer fee for the core service. Customers start on a compatible phone, with no new panel and no truck roll. A watch is optional and costs extra.",
        },
        {
          question: "What does one sale actually pay me?",
          answer: "At 25 percent, a $30 Family plan pays $7.50 a month. If an employer pays $8 per worker, you earn $2 per paid license. One Family plan covering six people pays one $7.50 commission; worker licenses pay per person.",
        },
        {
          question: "Who handles billing and customer setup?",
          answer: "MySentry handles subscription billing and helps customers finish signing up. You can see who activated in your dealer dashboard and follow up with anyone who needs help.",
        },
        {
          question: "When do I get paid?",
          answer: "Commissions are paid monthly. Check how discounts, annual plans and cancellations, including refunds, affect the amount before you quote a margin.",
        },
        {
          question: "Can I try MySentry before I decide to sell it?",
          answer: "Yes. Start the 7-day free trial at mysentry.ai/get. No credit card is required.",
        },
        {
          question: "If we leave the program, what happens to our customers?",
          answer: "Your customers keep their MySentry service. We keep supporting and billing them directly, so nobody loses protection.",
        },
        {
          question: "Can I promise a response time on alarms?",
          answer: "No. Rapid Response reviews the available information on each alarm and can request local emergency help when appropriate. Dispatch and arrival times vary, and customers should call 911 directly when they can.",
        },
      ])
        + `<div id="partner-close">${heading("You protect the property. Why stop at the door?")}`
        + `<p>${escapeHtml("Become a MySentry partner. Email Lynn Sarni at ")}<a href="mailto:lynn.sarni@rrms.com">lynn.sarni@rrms.com</a>${escapeHtml(" with your company name and the customers you serve. Margaret's dealer now protects Margaret, not just her house.")}</p>`
        + action(emailAction)
        + paragraph("Live Safe. Stay Healthy.")
        + `<p class="gps-note">${escapeHtml("Partnerships are subject to approval and agreed commercial terms. Use the approved agreement and current support documentation to describe the service.")}</p>`
        + `</div>`,
      tone: "dark",
    },
  ],
};

export default page;
