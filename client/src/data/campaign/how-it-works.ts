import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  id: "how-it-works",
  route: "/how-it-works",
  audience: "People setting up a personal or family safety plan",
  title: "How MySentry Works | Setup, Alerts and Response",
  description: "Set up supported devices, permissions and contacts. Understand MySentry alerts, Family GPS and incident-based professional monitoring before you rely on them.",
  hero: {
    kicker: "How MySentry works",
    title: "If your phone is out of reach, what's your plan?",
    text: "Your phone is charging across the room. Set up MySentry with supported alerts, chosen contacts and professional monitoring included in all paid plans.",
    note: "Supplemental service. Device support, permissions and connectivity matter.",
    image: {
      src: "/images/app-home.png",
      alt: "MySentry app home screen with the red Panic control",
      kind: "mockup",
      width: 558,
      height: 1074
    },
    primaryAction: { label: "Get MySentry", href: "/download" },
    secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" },
    proof: ["Choose your contacts", "Check your setup"]
  },
  keyFeatures: [
    "Panic and chosen contacts",
    "Supported fall and crash checks",
    "MeetSafe planned checks",
    "Family GPS on Family Plan"
  ],
  sections: [
    {
      id: "starting-alerts",
      kicker: "Your day",
      title: "Alone when something happens?",
      text: "Choose a situation.",
      layout: "stories",
      interaction: "stories",
      tone: "soft",
      cards: [
        {
          title: "A fall, your phone elsewhere",
          text: "You fall with your phone elsewhere. Check native watch SOS and MySentry support separately, then agree who should get involved.",
          problemId: "07-01",
          image: {
            src: "/assets/audience-seniors.webp",
            alt: "Older couple reviewing a phone together at home",
            kind: "photo",
            width: 1150,
            height: 863
          }
        },
        {
          title: "The dog walk without your phone",
          text: "The dog needs a walk; your phone stays indoors. Check MySentry watch support and connection. Native Galaxy SOS has separate requirements.",
          problemId: "07-02",
          image: {
            src: "/images/senior-couple-walking.jpg",
            alt: "Older couple outdoors checking a phone, with a watch visible",
            kind: "photo",
            width: 1920,
            height: 1280
          }
        },
        {
          title: "Chores with only your phone",
          text: "You're doing chores and reaching the screen becomes unsafe. Find manual Panic beforehand. Voice Panic needs a supported, configured setup.",
          problemId: "07-03",
          image: {
            src: "/assets/hero-woman.webp",
            alt: "Woman carrying a phone in an everyday outdoor setting",
            kind: "photo",
            width: 540,
            height: 540
          }
        }
      ],
      note: "Illustrative situations. Detection and delivery are not guaranteed."
    },
    {
      id: "supported-setup",
      problemId: "07-07",
      kicker: "1. Setup",
      title: "Devices, permissions, then people.",
      text: "Check device support, permissions and contacts. For a remote walk or drive, check connectivity and keep an independent way to seek help.",
      note: "Ikarya Watch: Coming Soon.",
      layout: "split",
      demo: "setup",
      tone: "light"
    },
    {
      id: "people-and-checks",
      kicker: "2. Alerts",
      title: "Match the alert to the moment.",
      layout: "features",
      interaction: "features",
      tone: "soft",
      cards: [
        {
          title: "Panic and chosen contacts",
          text: "Start Panic with supported manual or voice controls. Choose trusted contacts and discuss what they should do if an alert arrives.",
          image: {
            src: "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            alt: "MySentry Panic and emergency-contact composition on phones and a watch",
            kind: "mockup",
            width: 960,
            height: 712
          }
        },
        {
          title: "Supported fall and crash checks",
          text: "A supported device may recognize a fall or crash and begin a safety check. Review your model and settings; some events are missed.",
          image: {
            src: "/images/happy-senior-watch-800w.jpg",
            alt: "Older man outdoors looking at his watch",
            kind: "photo",
            width: 800,
            height: 532
          }
        },
        {
          title: "A planned check with MeetSafe",
          text: "Configure MeetSafe for a planned activity or meeting. Review its check-in behavior beforehand. A missed everyday call or text does not start an alert.",
          image: {
            src: "/assets/meetsafe-mockup.svg",
            alt: "MySentry MeetSafe artwork showing planned meetings and a safety check",
            kind: "mockup",
            width: 819,
            height: 753
          }
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    },
    {
      id: "response-journey",
      problemId: "07-05",
      kicker: "3. Response",
      title: "Who gets involved after an alert?",
      text: "Before driving, agree on your contacts' role. Active, paid-plan 24/7 monitoring reviews supported alerts and permitted context. Agents may coordinate emergency assistance following verification and the applicable process.",
      note: "Incident-based review, not surveillance. No guaranteed contact response, dispatch or arrival. Call emergency services first when safe and able.",
      layout: "split",
      demo: "response-flow",
      tone: "deep"
    },
    {
      id: "context-and-wellness",
      kicker: "Family GPS · Launched on Family Plan",
      title: "Last reported location, not live tracking.",
      text: "Family Plan shows the last reported location and update time. Only the Family Admin manages zones, assignments and Arrival/Departure/Both settings. Push and in-app notifications follow subsequent recognized crossings after activation.",
      note: "Initial position, switched-off zones and empty zones produce no new crossing alerts. Zone events never trigger Panic, 911, professional monitoring or Ring. No route playback.",
      layout: "split",
      demo: "family-gps",
      tone: "soft"
    },
    {
      id: "setup-faq",
      kicker: "Before you rely on it",
      title: "Build your plan.",
      layout: "faq",
      tone: "light",
      image: {
        src: "/images/family-phone-happy.jpg",
        alt: "Family on a sofa reviewing a phone together",
        kind: "photo",
        width: 612,
        height: 408
      },
      faqs: [
        {
          question: "Do I need a watch?",
          answer: "Start with a supported phone; some features need a supported watch. Native Apple and Galaxy SOS remain useful and separate. MySentry does not replace emergency services."
        },
        {
          question: "Who manages Family GPS sharing?",
          answer: "New members need Admin zone assignment. Child sharing follows automatically, without separate in-app acceptance. Adults participate within account permissions. OS permissions, connectivity and privacy requirements still apply."
        },
        {
          question: "What if my connection or settings change?",
          answer: "Recheck permissions, device support and contacts. Without the required connection or permissions, features may stop and alerts may not arrive. Keep an independent fallback."
        },
        {
          question: "Where does Ring fit?",
          answer: "During supported active Panic only, authorized responders may review permitted linked compatible-camera context. Ring is optional; camera events do not automatically trigger escalation. No unrestricted access or off-camera footage."
        },
        {
          question: "Are wellness readings medical advice?",
          answer: "Supported wellness signals are informational, not diagnosis, prediction or treatment. Seek medical advice about health concerns. A watch reading does not establish that you are safe."
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    }
  ]
};

export default page;
