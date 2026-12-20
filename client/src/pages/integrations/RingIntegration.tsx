import CampaignPage from "@/components/campaign/CampaignPage";
import type { CampaignPageData, CampaignVisual } from "@/components/campaign/types";
import basePage from "@/data/campaign/ring";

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
    title: "Ring protects your home. Who protects your family?",
    text: "Care for your wellbeing beyond the front door. MySentry brings supported critical health readings and wellness awareness, Panic Alarm, supported-device fall and crash detection, and Family GPS into your family's safety plan.",
    note: "Health insights are informational, not diagnosis. Features depend on supported devices, region, settings, permissions and connectivity.",
    image: familyPhoto,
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
      text: "You want to enjoy a walk or an afternoon at home without asking your family to watch every move. On a supported wearable setup, MySentry uses supported critical health readings for wellness awareness. A concern may continue a configured alert workflow when its confirmation conditions are met.",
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
          image: basePage.sections[3].cards?.[0].image,
        },
        {
          title: "Supported fall and crash detection",
          text: "A supported-device fall or crash event may start a Safety Check when you struggle to act. Detection depends on the device and configuration, and cannot detect every incident.",
          image: walkingPhoto,
        },
        {
          title: "Family GPS",
          text: "See the last reported location and update time for a family member under the supported Family Plan permissions. A location update is not proof of safety and does not start an emergency response.",
          note: "GPS does not trigger Panic, 911, professional monitoring or Ring. Review account permissions, settings and connectivity together.",
          image: familyPhoto,
          action: { label: "Review family safety features", href: "/use-cases/family-safety-app" },
        },
      ],
      action: trialAction,
      secondaryAction: {
        label: "Compare app plans",
        href: "#ring-app-plans",
      },
    },
    {
      id: "household-blind-spots",
      kicker: "Beyond the camera view",
      title: "Make a plan for time on your own.",
      note: "Agree together what to share. These situations are illustrative, not customer stories. Review is incident-based, not continuous surveillance.",
      layout: "stories",
      interaction: "stories",
      tone: "light",
      cards: [
        {
          title: "A change in a supported reading",
          text: "You notice a change in the wellness information from your supported wearable. Follow your care plan and seek medical advice when needed. MySentry provides supplemental context, not a medical assessment.",
          image: wellbeingPhoto,
        },
        {
          title: "You need help away from the doorbell",
          text: "You are home alone and need to ask for help outside the camera view. A configured Panic control can start the supported alert workflow; it does not create footage where no camera exists.",
          problemId: "03-03",
          image: familyPhoto,
        },
        {
          title: "A fall while out walking",
          text: "You lose your footing away from home. On a supported setup, a qualifying fall event may begin a Safety Check. Keep a direct way to call emergency services because detection and delivery are not guaranteed.",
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
      title: "Set it up together in four steps.",
      text: "Choose the features you want and the people you trust before you need an alert.",
      note: "Website explanation, not an app screen. Ring linking is optional and requires a compatible setup, permission and authorized responders.",
      layout: "steps",
      demo: "setup",
      tone: "light",
      cards: [
        {
          title: "Check your setup",
          text: "Review supported phone and wearable features, regional availability and connectivity.",
        },
        {
          title: "Choose your permissions",
          text: "Enable the permissions for the wellness, Panic, detection and location features you choose.",
        },
        {
          title: "Agree who follows up",
          text: "Choose trusted contacts and discuss what each person should do after a Safety Check or alert.",
        },
        {
          title: "Keep a direct emergency option",
          text: "Know how to contact local emergency services. MySentry is supplemental, not a replacement for emergency services or medical advice.",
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
      kicker: "MySentry app plans",
      title: "Choose a plan for you or your family.",
      text: "Start with a 7-day free trial. Cancel anytime. All paid app plans include 24/7 professional monitoring.",
      layout: "split",
      tone: "soft",
      image: familyPhoto,
      cards: [
        {
          title: "Individual",
          text: "$15/month or $144/year for you.",
        },
        {
          title: "Family",
          text: "$30/month or $288/year for you plus up to 5 loved ones, 6 people total.",
        },
        {
          title: "The separate Ring offer",
          text: "Ring's $4.99/month per device offer is separate from these MySentry app plans. Review the Ring listing for that offer's billing, eligibility and subscription terms. Cancelling one subscription does not cancel the other.",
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
          answer: "MySentry uses supported critical health readings for informational wellness context on compatible setups. A concern may continue a configured alert workflow when confirmation conditions are met. Readings and availability depend on the device, settings and permissions. This is not diagnosis, medical advice or a guarantee that a health concern will be detected.",
        },
        ...basePage.sections[5].faqs!.slice(0, 3),
        {
          question: "What setup does my household need?",
          answer: "Check supported devices, regional availability, permissions, connectivity and settings before use. Agree trusted-contact roles and keep a direct emergency option. MySentry is supplemental; Ikarya Watch is Coming Soon.",
        },
        {
          question: "How much are the MySentry app plans?",
          answer: "Individual is $15/month or $144/year. Family is $30/month or $288/year for you plus up to 5 loved ones, 6 people total. 24/7 professional monitoring is included in all paid plans. A 7-day free trial is available. Cancel anytime. Device, region, connectivity and permission limits apply.",
        },
        {
          question: "Is the Ring offer the same as a MySentry app plan?",
          answer: "No. Ring's $4.99/month per device offer is separate from the Individual and Family app plans. Review its current terms in the Ring listing. Ring and MySentry subscriptions are independent; cancelling one does not cancel the other.",
        },
      ],
      action: trialAction,
      secondaryAction: ringAction,
    },
  ],
};

export default function RingIntegration() {
  return <CampaignPage page={page} />;
}
