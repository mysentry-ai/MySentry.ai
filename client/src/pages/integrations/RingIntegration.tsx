import CampaignPage from "@/components/campaign/CampaignPage";
import type {
  CampaignPageData,
  CampaignVisual,
} from "@/components/campaign/types";
import basePage from "@/data/campaign/ring";
import "./ring-visual.css";

const trialAction = { label: "Start 7-Day Free Trial", href: "/download" };
const ringAction = {
  label: "Review the separate Ring offer",
  href: "https://ring.com/appstore/mysentry?q=mysen",
};

const familyPhoto: CampaignVisual = {
  src: "/images/family-phone-happy.jpg",
  alt: "Parents and children smiling together while looking at a phone at home",
  kind: "photo",
  width: 612,
  height: 408,
};
const wellbeingPhoto: CampaignVisual = {
  src: "/images/happy-senior-watch.jpg",
  alt: "An older man smiling as he checks his watch outdoors",
  kind: "photo",
  width: 1000,
  height: 666,
};
const walkingPhoto: CampaignVisual = {
  src: "/images/happy-senior-hiking-800w.jpg",
  alt: "Friends enjoying a walk together on a woodland trail",
  kind: "photo",
  width: 800,
  height: 450,
};

// Keep shared campaign identity, presentation, and controller hooks intact.
const page: CampaignPageData = {
  ...basePage,
  hero: {
    ...basePage.hero,
    title: "Your wellbeing goes beyond the Ring camera.",
    text: "Start with supported critical health readings and wellness awareness. Add Panic, supported fall and crash detection, Family GPS and a plan for who follows up after an alert.",
    note: "Health insights are informational, not diagnosis. Features depend on supported devices, region, settings, permissions and connectivity.",
    image: familyPhoto,
    mockup: {
      ...basePage.hero.mockup!,
      alt: "Supplied MySentry product mockup showing health monitoring, trusted contacts and a Panic control",
      caption:
        "Supplied product mockup. Illustrative screen, not a live account.",
    },
    primaryAction: trialAction,
    secondaryAction: ringAction,
    proof: [
      "7-day free trial. Cancel anytime.",
      "24/7 professional monitoring included in all paid plans",
    ],
  },
  keyFeatures: [
    "Supported critical health readings and wellness awareness",
    "Manual or voice Panic",
    "Supported-device fall and crash detection",
    "Family GPS",
    "24/7 professional monitoring included in all paid plans",
    "Optional permitted Ring context",
  ],
  sections: [
    {
      id: "beyond-the-doorbell",
      problemId: "03-01",
      kicker: "Your wellbeing comes first",
      title: "Your wellbeing matters beyond the camera view.",
      text: "A camera cannot show how you feel on a walk or during an afternoon at home. You want to keep your routines without asking family to watch every move.",
      note: "Available readings depend on the device and permissions. Wellness context is not diagnosis or medical advice, and it cannot identify every health concern. Keep your usual care and emergency plans.",
      layout: "split",
      tone: "light",
      image: wellbeingPhoto,
      action: {
        label: "Review supported devices",
        href: "/safety-for/phone-and-watch-owners",
      },
    },
    {
      id: "what-mysentry-adds",
      kicker: "Your personal safety plan",
      title: "Wellbeing first. Help when you need it.",
      text: "Choose the supported features that fit your day, then agree who should follow up on an alert.",
      layout: "features",
      interaction: "features",
      tone: "soft",
      cards: [
        {
          title: "Health and wellness awareness",
          text: "Review supported critical health readings for informational wellness context. Available signals vary by wearable and setup; this is not a diagnosis or a substitute for professional care.",
          image: wellbeingPhoto,
        },
        {
          title: "Panic Alarm",
          text: "Ask for help through a configured manual or voice Panic control. Supported phone and watch controls need setup, permissions and a working connection.",
          image: {
            ...basePage.sections[3].cards![0].image!,
            alt: "Supplied MySentry phone and watch product mockup with a Panic control",
            caption:
              "Supplied product mockup. Controls depend on the supported device and setup.",
          },
        },
        {
          title: "Supported fall and crash detection",
          text: "A supported-device fall or crash event may start a Safety Check when you struggle to act. Detection depends on the device and configuration, and cannot detect every incident.",
          image: walkingPhoto,
        },
        {
          title: "Family GPS",
          text: "On the Family Plan, your Admin creates shared zones and assigns members. See available family locations and detected arrivals or departures. A location update is not proof of safety and does not start an emergency response.",
          note: "Assigned children share available location automatically, subject to phone permissions and connectivity. GPS does not trigger Panic, 911, professional monitoring or Ring.",
          image: { src: "/family-gps-homezone-960.cd859cea37e9.webp", width: 960, height: 1144, kind: "mockup", alt: "Supplied Family GPS mockup with saved zones and an example arrival notification", caption: "Supplied app mockup. Example account; addresses redacted." },
          action: {
            label: "Explore Family GPS",
            href: "/features/family-gps",
          },
        },
      ],
      action: trialAction,
      secondaryAction: {
        label: "Compare service plans",
        href: "#ring-app-plans",
      },
    },
    {
      id: "household-blind-spots",
      kicker: "Beyond the camera view",
      title: "Three gaps in a camera-only plan.",
      text: "Wanting backup should leave room for your own space. Agree together what to share.",
      note: "Illustrative situations, not customer stories. Review is incident-based, not continuous surveillance.",
      layout: "split",
      tone: "light",
      image: familyPhoto,
      cards: [
        {
          title: "A change in a supported reading",
          text: "You notice a change in your wearable's wellness information. A camera view cannot assess your health. Follow your care plan and seek medical advice when needed.",
          image: wellbeingPhoto,
        },
        {
          title: "You need help away from the doorbell",
          text: "You are home alone and need help in a room outside camera coverage. The doorbell cannot show what happened there.",
          problemId: "03-03",
          image: familyPhoto,
        },
        {
          title: "A fall while out walking",
          text: "You lose your footing on a walk, beyond your home cameras. Reaching your phone may be difficult.",
          problemId: "03-02",
          image: walkingPhoto,
        },
      ],
      action: {
        label: "Plan family safety without constant tracking",
        href: "/guides/family-safety-without-constant-tracking",
      },
    },
    {
      id: "useful-context",
      problemId: "03-09",
      kicker: "When an alert needs attention",
      title: "Know what happens after an alert.",
      text: "An alert starts the supported workflow, followed by a Safety Check. If the alert continues, trusted contacts are notified. A monitoring professional can review permitted details and help coordinate emergency assistance when appropriate, following verification and the applicable response process.",
      note: "24/7 professional monitoring is included in all paid plans. Device, region, connectivity and permission limits apply. MySentry does not replace emergency services or medical advice. Call emergency services first when safe and able.",
      layout: "split",
      demo: "response-flow",
      tone: "soft",
      cards: [
        {
          title: "Ring adds context, not detection",
          text: "Compatible linked Ring cameras may add permitted context for authorized responders during a supported active Panic. No off-camera footage or camera-event escalation. Detection, contact and rescue are not guaranteed.",
        },
      ],
      action: {
        label: "See how the response works",
        href: "/how-it-works",
      },
    },
    {
      id: "ring-linking",
      kicker: "Before the next walk",
      title: "Get MySentry ready in three steps.",
      text: "Choose the features you want and the people you trust before you need an alert.",
      note: "Website explanation, not an app screen. Ring linking is optional and requires a compatible setup, permission and authorized responders. Keep a direct way to call emergency services when safe and able.",
      layout: "steps",
      demo: "setup",
      tone: "light",
      cards: [
        {
          title: "Get the app",
          text: "Download MySentry. Review supported phone and wearable features, regional availability and connectivity before starting your trial.",
        },
        {
          title: "Choose your permissions",
          text: "Enable the permissions for the wellness, Panic, detection and location features you choose.",
        },
        {
          title: "Add your people and agree a plan",
          text: "Choose trusted contacts and agree who follows up. Use a configured Panic control when needed. Supported alerts may continue after a Safety Check; delivery and response are not guaranteed.",
        },
      ],
      action: trialAction,
      secondaryAction: {
        label: "Read the family safety guide",
        href: "/guides/family-safety-without-constant-tracking",
      },
    },
    {
      id: "ring-app-plans",
      kicker: "MySentry service plans",
      title: "Choose a plan for you or your family.",
      text: "Start with a 7-day free trial. Cancel anytime. All paid plans include 24/7 professional monitoring.",
      layout: "split",
      tone: "soft",
      image: familyPhoto,
      cards: [
        {
          title: "Individual",
          text: "$10/month (regular $15/month; 33% off until December 31) or $120/year (regular $144/year) for you.",
        },
        {
          title: "Family",
          text: "$20/month (regular $30/month; 33% off until December 31) or $240/year (regular $288/year) for you plus up to 5 loved ones, 6 people total.",
        },
        {
          title: "The separate Ring offer",
          text: "Ring's $4.99/month per device offer is separate from these MySentry service plans. Review the Ring listing for that offer's billing, eligibility and subscription terms. Cancelling one subscription does not cancel the other.",
          action: ringAction,
        },
      ],
      note: "Features and response remain subject to supported devices, region, settings, permissions and connectivity. Opening the download page does not activate a trial.",
      action: trialAction,
      secondaryAction: {
        label: "Review app plan details",
        href: "/pricing#pricing-plans",
      },
    },
    {
      ...basePage.sections[5],
      title: "Keep your routines. Prepare your backup.",
      text: "Start with your wellbeing, choose trusted contacts and make a practical plan for time at home or out walking.",
      image: walkingPhoto,
      faqs: [
        {
          question: "What does health and wellness awareness mean?",
          answer:
            "MySentry uses supported critical health readings for informational wellness context on compatible setups. A concern may continue a configured alert workflow when confirmation conditions are met. Readings and availability depend on the device, settings and permissions. This is not diagnosis, medical advice or a guarantee that a health concern will be detected.",
        },
        ...basePage.sections[5].faqs!.slice(0, 3),
        {
          question: "What setup does my household need?",
          answer:
            "Check supported devices, regional availability, permissions, connectivity and settings before use. Agree trusted-contact roles and keep a direct emergency option. MySentry is supplemental; Ikarya Watch is Coming Soon.",
        },
        {
          question: "How much are the MySentry service plans?",
          answer:
            "Individual is $10/month (regular $15/month; 33% off until December 31) or $120/year (regular $144/year). Family is $20/month (regular $30/month; 33% off until December 31) or $240/year (regular $288/year) for you plus up to 5 loved ones, 6 people total. 24/7 professional monitoring is included in all paid plans. A 7-day free trial is available. Cancel anytime. Device, region, connectivity and permission limits apply.",
        },
        {
          question: "Is the Ring offer the same as a MySentry service plan?",
          answer:
            "No. Ring's $4.99/month per device offer is separate from the Individual and Family service plans. Review its current terms in the Ring listing. Ring and MySentry subscriptions are independent; cancelling one does not cancel the other.",
        },
      ],
      action: trialAction,
      secondaryAction: ringAction,
    },
  ],
};

// Keep the existing campaign shell, motion and feature selector. Household
// problems come before the feature answer, followed by an existing explainer.
const orderedSections = [
  "beyond-the-doorbell",
  "household-blind-spots",
  "ring-explainer",
  "what-mysentry-adds",
  "useful-context",
  "ring-linking",
  "ring-app-plans",
  "ring-faq-and-action",
];

// Source: the existing HomepageExperience.tsx explainer and thumbnail.
// Public title/channel checked, but playback is not claimed as verified.
page.sections.push({
  id: "ring-explainer",
  kicker: "MySentry explainer",
  title: "See how the pieces fit together.",
  text: "A general MySentry overview of supported health readings, personal safety alerts and the people who can follow up. It is not a Ring setup tutorial or a customer testimonial.",
  note: "Opens YouTube only when you choose to play. 24/7 professional monitoring is included in all paid plans. Features depend on supported devices, region, settings, permissions and connectivity. Detection, delivery and response are not guaranteed.",
  layout: "split",
  tone: "soft",
  image: {
    src: "https://i.ytimg.com/vi/7eT5sQQgsm8/hqdefault.jpg",
    alt: "Thumbnail for the existing MySentry personal safety and health explainer on YouTube",
    kind: "photo",
    width: 480,
    height: 360,
    caption:
      "MySentry explainer. Published by MySentry | Personal Safety & Health on YouTube.",
  },
  action: {
    label: "Play MySentry explainer on YouTube",
    href: "https://www.youtube.com/watch?v=7eT5sQQgsm8",
  },
});
page.sections.sort(
  (a, b) => orderedSections.indexOf(a.id) - orderedSections.indexOf(b.id)
);

export default function RingIntegration() {
  return <CampaignPage page={page} />;
}
