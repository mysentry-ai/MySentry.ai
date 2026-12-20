import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  id: "phone-watch-owners",
  route: "/safety-for/phone-and-watch-owners",
  audience: "Phone and smartwatch owners",
  title: "What happens after your watch detects a fall?",
  description: "Keep native SOS. MySentry adds a connected response plan for supported phone and watch alerts, chosen contacts and paid-plan professional monitoring.",
  hero: {
    kicker: "For phone and smartwatch owners",
    title: "Your watch raised an alert. Who gets involved next?",
    text: "Choose your contacts. MySentry adds a connected safety service for supported phone and watch alerts, with professional monitoring included in all paid plans.",
    note: "Call emergency services first when safe and able.",
    image: {
      src: "/performance-art/hero-mysentry-app-composite-960.02571e4f2f2d21b3.webp",
      alt: "MySentry phone and watch composition with the red Panic control",
      kind: "mockup",
      width: 960,
      height: 540
    },
    primaryAction: { label: "Get MySentry", href: "/download" },
    secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" },
    proof: ["Supported phone and watch setup", "Paid-plan 24/7 professional monitoring"]
  },
  keyFeatures: [
    "Manual or voice Panic",
    "Fall and crash checks",
    "Contacts and professional monitoring",
    "Family GPS"
  ],
  sections: [
    {
      id: "real-moments",
      kicker: "Everyday moments",
      title: "At home, on a walk or behind the wheel",
      text: "A home fall leaves your phone out of reach. On a dog walk, your watch's connection is uncertain without your phone. After a collision, your contacts are unsure who acts. You want to get on with your day, not guess who would follow up.",
      layout: "stories",
      interaction: "stories",
      tone: "light",
      cards: [
        {
          title: "Apple Watch at home",
          text: "Your Apple Watch is on your wrist, but a fall leaves the phone in another room. Reaching it feels unsafe.",
          image: {
            src: "/assets/audience-seniors.webp",
            alt: "Older couple reviewing a phone together at home",
            kind: "photo",
            width: 1150,
            height: 863
          },
          problemId: "07-01"
        },
        {
          title: "Galaxy Watch on a dog walk",
          text: "Your Galaxy Watch goes on the dog walk; your phone stays indoors. You are unsure whether the watch has the connection it needs.",
          image: {
            src: "/images/senior-couple-walking.jpg",
            alt: "Couple outdoors reviewing a phone, with a watch on the owner's wrist",
            kind: "photo",
            width: 1920,
            height: 1280
          },
          problemId: "07-02"
        },
        {
          title: "After a driving incident",
          text: "After a collision, your contacts are unsure who should call or follow up. Each might assume someone else is handling it.",
          action: { label: "Check your setup", href: "/how-it-works" },
          image: {
            src: "/images/app-home.png",
            alt: "Current MySentry home screen with manual Panic control",
            kind: "mockup",
            width: 558,
            height: 1074
          },
          problemId: "07-03"
        }
      ]
    },
    {
      id: "device-reality",
      kicker: "Your subscription",
      title: "A connected service alongside native SOS",
      text: "MySentry links supported alerts with chosen contacts and paid-plan monitoring. Keep native SOS independent. Before choosing a plan, confirm device support, permissions and connectivity.",
      layout: "features",
      interaction: "features",
      tone: "soft",
      cards: [
        {
          title: "Start a supported Panic",
          text: "Start Panic through supported manual or voice controls on your configured phone or compatible watch. Review those controls before relying on them.",
          image: {
            src: "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            alt: "Current MySentry Panic and emergency-contact composition",
            kind: "mockup",
            width: 960,
            height: 712
          }
        },
        {
          title: "Supported fall and crash checks",
          text: "Supported fall or crash workflows begin a safety check. Support depends on your model and settings; phone ownership alone does not mean automatic fall detection.",
          image: {
            src: "/images/happy-senior-watch-800w.jpg",
            alt: "Watch owner looking at his wrist outdoors",
            kind: "photo",
            width: 800,
            height: 532
          }
        },
        {
          title: "Contacts and incident-based monitoring",
          text: "You choose your contacts. Professional monitoring, included in all paid plans, reviews supported incidents and permitted context, with possible emergency escalation after verification.",
          image: {
            src: "/images/feature-monitoring.jpg",
            alt: "Illustrative photograph of headset-wearing support staff",
            kind: "photo",
            width: 680,
            height: 400
          }
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    },
    {
      id: "after-alert",
      problemId: "07-05",
      kicker: "After an alert",
      title: "Agree who acts before the next walk or drive",
      text: "Before a walk or drive, agree which contact checks an alert and who follows up if that person is unavailable. Head out with named roles, rather than assuming someone else will act.",
      note: "Detection, alert delivery, contact, emergency dispatch and rescue are not guaranteed.",
      layout: "steps",
      demo: "response-flow",
      tone: "light"
    },
    {
      id: "plan-details",
      kicker: "Optional Family GPS",
      title: "See the last reported location and time",
      text: "On the Family Plan, see a last reported location and update time. Familiar zones support Arrival, Departure or Both notifications for subsequent recognized crossings after activation, through push and in-app notifications.",
      note: "Illustrative website demo. Zone events never trigger Panic, 911, professional monitoring or Ring.",
      layout: "split",
      demo: "family-gps",
      tone: "soft"
    },
    {
      id: "trust-boundaries",
      kicker: "Your questions",
      title: "Keep native SOS. Know the limits.",
      layout: "faq",
      tone: "light",
      image: {
        src: "/images/family-phone-happy.jpg",
        alt: "Family reviewing a phone together on a sofa",
        kind: "photo",
        width: 612,
        height: 408
      },
      faqs: [
        {
          question: "Does MySentry replace native SOS?",
          answer: "No. Keep native Apple and Galaxy SOS independent. MySentry has separate device, permission, connectivity and plan requirements. Call emergency services first when safe and able."
        },
        {
          question: "Does a watch work without my phone?",
          answer: "Do not assume standalone watch operation. Confirm the supported configuration and connection. Phone-only use does not imply automatic fall detection or hands-free access."
        },
        {
          question: "Is professional monitoring always watching?",
          answer: "No. Paid-plan monitoring reviews supported incidents and alerts, not continuous surveillance. Detection, delivery, response timing and safety are not guaranteed. MySentry does not diagnose or predict medical emergencies."
        },
        {
          question: "Who manages Family GPS zones?",
          answer: "Only the Family Admin manages zones, assignments and event types. New members need assignment. Available child sharing is automatic after assignment, without separate in-app acceptance. OS permissions, connectivity and adult account permissions apply."
        },
        {
          question: "What does Ring add?",
          answer: "During a supported ACTIVE Panic only, authorized responders may receive permitted compatible-camera context. Ring does not provide arbitrary camera access, automatic camera-event escalation, off-camera footage or Family GPS camera linkage."
        }
      ]
    },
    {
      id: "choose-next-step",
      problemId: "07-07",
      kicker: "Get started",
      title: "Head out knowing who has agreed to follow up",
      text: "For everyday outings with clear contact roles, review device support before getting MySentry. Keep an independent fallback for lost connectivity; there is no satellite or offline promise.",
      layout: "closing",
      tone: "deep",
      image: {
        src: "/images/hero-desktop.webp",
        alt: "Family spending time together outdoors",
        kind: "photo",
        width: 1920,
        height: 1072
      },
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    }
  ]
};

export default page;
