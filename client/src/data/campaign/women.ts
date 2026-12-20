import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  id: "women-solo-travel",
  route: "/use-cases/safety-app-for-women",
  audience: "Women, solo travelers, commuters, and solo professionals",
  title: "A safety backup for late shifts and solo travel",
  description: "Prepare for a late commute, client meeting or solo trip with MySentry Panic, MeetSafe checks and supported crash checks, connected to chosen contacts and paid-plan professional monitoring.",
  hero: {
    kicker: "For women and solo travelers",
    title: "Leaving work alone? Have a way to ask for help.",
    text: "The shift is over. There’s still the walk to your car. MySentry connects supported alerts and timed checks with your chosen contacts and paid-plan professional monitoring.",
    note: "A supplemental safety service. Supported setup, permissions and connectivity apply.",
    image: {
      src: "/images/cdn/hero-women-safety-3jLHVRmcPw7sPeN2PuY5Ag.webp",
      alt: "Woman holding a phone while walking along a city street at dusk",
      kind: "photo",
      width: 1920,
      height: 1280
    },
    mockup: {
      src: "/images/app-home.png",
      alt: "Current MySentry home screen with its red Panic control",
      kind: "mockup",
      width: 558,
      height: 1074
    },
    primaryAction: { label: "Get MySentry", href: "/download" },
    secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" },
    proof: ["Panic on supported devices", "MeetSafe timed checks"]
  },
  keyFeatures: ["Panic Alarm", "MeetSafe timed checks", "Supported crash checks"],
  sections: [
    {
      id: "three-moments",
      kicker: "Time on your own",
      title: "Three moments to plan for.",
      text: "Intimidating behavior on the walk from work makes stopping to call feel unsafe. Unwanted attention leaves you uneasy while changing trains. A client becomes intimidating during a solo property appointment.",
      layout: "stories",
      interaction: "stories",
      tone: "soft",
      cards: [
        {
          title: "Leaving a late shift",
          text: "You’re heading to your car after work. Someone’s behavior makes stopping to call feel unsafe, but you still need to get home.",
          problemId: "06-01",
          image: {
            src: "/images/challenge-female-rideshare-800w.jpg",
            alt: "Woman checking a smartwatch while seated in a car at night",
            caption: "Illustrative commute after work",
            kind: "photo",
            width: 800,
            height: 1433
          }
        },
        {
          title: "Waiting for evening transit",
          text: "You’re changing trains when unwanted attention leaves you uneasy about waiting for the next one.",
          problemId: "06-02",
          image: {
            src: "/images/challenge-individual-commute-800w.jpg",
            alt: "Woman carrying a bag beside a covered roadway at night",
            caption: "Illustrative evening commute",
            kind: "photo",
            width: 800,
            height: 1433
          }
        },
        {
          title: "Showing a property alone",
          text: "The appointment runs late and the client becomes intimidating. You’re alone with them, deciding whether to end the visit.",
          problemId: "06-11",
          image: {
            src: "/images/cdn/hero-real-estate-dAoBKmzF88UvcCt9qLwiSC.webp",
            alt: "Real-estate professional holding a phone outside a property for sale",
            kind: "photo",
            width: 1920,
            height: 1280
          }
        }
      ]
    },
    {
      id: "plan-before-leaving",
      kicker: "Before you go",
      title: "Agree who follows up before your shift.",
      text: "Before your next late shift, choose a contact and schedule a MeetSafe check. Agree together who follows up and what they’ll do, instead of assuming someone will notice a missing home-safe text. Check device support, permissions and connectivity; keep local emergency options.",
      layout: "split",
      demo: "setup"
    },
    {
      id: "when-situation-changes",
      kicker: "Your safety tools",
      title: "Help requests, checks and a response plan.",
      text: "Panic and MeetSafe connect to your chosen contacts and paid-plan professional monitoring. Crash checks are a separate, device-dependent option.",
      layout: "features",
      interaction: "features",
      tone: "light",
      cards: [
        {
          title: "Start a Panic Alarm",
          text: "Use supported phone or watch controls, including supported voice Panic, to request help. Alerts share permitted incident details under your configured response plan.",
          note: "Use when safe. Contact and assistance are not guaranteed.",
          problemId: "06-01",
          image: {
            src: "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            alt: "Current MySentry Panic and emergency-contact composition",
            kind: "mockup",
            width: 960,
            height: 712
          }
        },
        {
          title: "Set a MeetSafe check",
          text: "Before a solo appointment, schedule a MeetSafe check and agree who follows up if it is missed. Follow your broker’s client-verification and safety procedures.",
          note: "A missed check does not guarantee contact or help.",
          problemId: "06-04",
          image: {
            src: "/assets/meetsafe-mockup.svg",
            alt: "MySentry MeetSafe meeting list and safety-check composition",
            kind: "mockup",
            width: 819,
            height: 753
          }
        },
        {
          title: "Understand supported crash checks",
          text: "Driving alone on a remote road? A supported device may begin a crash check when connected. Keep independent emergency equipment and a travel plan.",
          note: "No universal detection, offline or satellite service, or roadside assistance.",
          problemId: "06-07",
          image: {
            src: "/images/crash-detection-feature.svg",
            alt: "MySentry crash-check artwork showing phone and watch prompts",
            kind: "mockup"
          }
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    },
    {
      id: "response-scope",
      kicker: "After an alert",
      title: "People and context behind an alert.",
      text: "MySentry connects supported alerts, permitted context, chosen contacts and paid-plan professional monitoring. Monitoring reviews incidents, with possible emergency escalation after verification. It is not continuous surveillance.",
      note: "Call emergency services first when safe and able. Detection, delivery, contact, dispatch, arrival, rescue and safety are not guaranteed.",
      layout: "split",
      demo: "response-flow",
      tone: "deep"
    },
    {
      id: "safety-plan-faq",
      kicker: "Know the limits",
      title: "Check the limits before you go.",
      layout: "faq",
      image: {
        src: "/images/hero-women-living-alone.png",
        alt: "Woman jogging along a waterfront with a smartwatch",
        kind: "photo",
        width: 1920,
        height: 1280
      },
      faqs: [
        {
          question: "Is Family GPS part of these alerts?",
          answer: "Family Plan GPS is separate: last-reported location, update time and subsequent recognized zone crossings after activation. Family Admin alone manages zones, assignments and event type. Adults participate within account permissions; assigned children share available location without in-app acceptance. OS permissions, connectivity and privacy apply. Crossings produce push and in-app notifications only, never Panic, monitoring, Ring or 911."
        },
        {
          question: "What if I lose signal?",
          answer: "Alerts depend on connectivity and supported setup. Underground or on remote roads, keep an independent travel plan and local emergency options."
        },
        {
          question: "Does a missed MeetSafe check call 911?",
          answer: "Do not assume that. Contacts, monitoring review and possible emergency escalation follow the supported workflow. A scheduled check does not guarantee assistance."
        },
        {
          question: "Does Ring watch me while I’m away?",
          answer: "No. Compatible linked cameras provide permitted context to authorized responders only during a supported active Panic. Camera events do not automatically escalate."
        },
        {
          question: "What about watch SOS and wellness?",
          answer: "Keep supported native Apple and Galaxy SOS independent of MySentry. Confirm phone, watch and connection requirements. Ikarya Watch is Coming Soon. Wellness signals do not diagnose or prevent medical conditions."
        }
      ],
      action: { label: "See how MySentry works", href: "/how-it-works" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    },
    {
      id: "close-with-a-plan",
      kicker: "Before you leave",
      title: "Keep work and travel on your terms.",
      text: "Keep making your own work and travel plans, with follow-up agreed rather than left to guesswork. Check supported setup before your next late shift, then download and choose a plan.",
      layout: "closing",
      tone: "soft",
      image: {
        src: "/performance-art/hero-mysentry-app-composite-960.02571e4f2f2d21b3.webp",
        alt: "Current MySentry phone and watch composition",
        kind: "mockup",
        width: 960,
        height: 540
      },
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    }
  ]
};

export default page;
