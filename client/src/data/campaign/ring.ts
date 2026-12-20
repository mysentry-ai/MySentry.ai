import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  id: "ring-households",
  route: "/integrations/ring",
  audience: "Ring households and returning Ring users",
  title: "Personal safety that travels beyond your Ring cameras",
  description: "MySentry adds supported personal safety alerts, chosen contacts and incident-based professional monitoring for Ring households on the move.",
  hero: {
    kicker: "For Ring households",
    title: "Your evening walk goes beyond the Ring camera.",
    text: "MySentry connects supported personal safety alerts with chosen contacts and incident-based professional monitoring.",
    note: "Ring context requires a supported active Panic, permission and authorized responders.",
    image: {
      src: "/images/hero-desktop.webp",
      alt: "A multigenerational family together outdoors",
      kind: "photo",
      width: 1920,
      height: 1072
    },
    mockup: {
      src: "/images/app-home.png",
      alt: "Current MySentry home screen with the red Panic control",
      kind: "mockup",
      width: 558,
      height: 1074
    },
    primaryAction: {
      label: "Explore MySentry for Ring",
      href: "https://ring.com/appstore/mysentry?q=mysen"
    },
    secondaryAction: {
      label: "Get MySentry",
      href: "/download"
    },
    proof: ["Chosen contacts and paid-plan monitoring"]
  },
  keyFeatures: [
    "Manual or voice Panic",
    "Supported fall and crash checks",
    "Contacts and paid-plan monitoring",
    "Optional permitted Ring context"
  ],
  sections: [
    {
      id: "beyond-the-doorbell",
      problemId: "03-01",
      kicker: "Beyond home",
      title: "When the camera view isn't enough.",
      text: "Your evening walk leaves the camera view. A bathroom fall or garage injury happens out of sight, with the phone out of reach. An alarm starts, but you cannot explain where you are or what happened.",
      layout: "split",
      tone: "light",
      image: {
        src: "/images/hero-female-active.jpg",
        alt: "Woman checking her watch during outdoor exercise",
        kind: "photo",
        width: 612,
        height: 408
      },
      action: {
        label: "Review direct plans",
        href: "/pricing#pricing-plans"
      }
    },
    {
      id: "household-blind-spots",
      kicker: "Off camera",
      title: "You still want your own space.",
      note: "Wanting backup doesn’t mean wanting relatives to watch daily life. Agree together what to share. These situations are illustrative.",
      layout: "stories",
      interaction: "stories",
      tone: "soft",
      cards: [
        {
          title: "A fall in an uncovered room",
          text: "An older relative falls in the bathroom. The phone is out of reach, and the room is outside camera coverage.",
          problemId: "03-02",
          image: {
            src: "/assets/audience-seniors.webp",
            alt: "Older couple reviewing a phone together at home",
            kind: "photo",
            width: 1150,
            height: 863
          }
        },
        {
          title: "An injury in the garage",
          text: "You hurt your hand moving boxes alone. The driveway camera does not show what happened inside.",
          problemId: "03-03",
          image: {
            src: "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            alt: "Current MySentry Panic and emergency-contact composition",
            kind: "mockup",
            width: 960,
            height: 712
          }
        },
        {
          title: "A collision on the road",
          text: "A driver has a serious collision away from home and cannot explain the location or what happened.",
          problemId: "03-06",
          image: {
            src: "/images/cdn/hero-drivers-2tf2voUCE3vZwoxWyjJ55z.webp",
            alt: "Driver with both hands on the wheel on a highway",
            kind: "photo",
            width: 1920,
            height: 1280
          }
        }
      ]
    },
    {
      id: "useful-context",
      problemId: "03-09",
      kicker: "Connected support",
      title: "A safety service for the gaps.",
      text: "MySentry connects supported alerts, chosen contacts and paid-plan professional monitoring. Review is incident-based, not continuous surveillance. Compatible linked Ring cameras may add permitted context for authorized responders during a supported active Panic.",
      note: "Website explanation, not an app screen. No off-camera footage or camera-event escalation. Detection, contact and rescue are not guaranteed.",
      layout: "split",
      demo: "response-flow",
      tone: "light",
      action: {
        label: "See how Ring linking works",
        href: "/how-it-works"
      }
    },
    {
      id: "what-mysentry-adds",
      kicker: "Personal safety backup",
      title: "Four parts of one service.",
      layout: "features",
      interaction: "features",
      tone: "soft",
      cards: [
        {
          title: "Start a Panic Alarm",
          text: "Start with a supported phone; add a compatible watch for supported controls. Manual or voice Panic needs setup, permissions and a working connection.",
          image: {
            src: "/performance-art/hero-mysentry-app-composite-960.02571e4f2f2d21b3.webp",
            alt: "Current MySentry phone and watch composition with a Panic control",
            kind: "mockup",
            width: 960,
            height: 540
          }
        },
        {
          title: "Supported fall and crash checks",
          text: "Supported fall and serious-crash checks may start a safety check when you struggle to act. They do not detect every incident.",
          image: {
            src: "/images/happy-senior-watch.jpg",
            alt: "Older man checking his watch outdoors, a lifestyle illustration",
            kind: "photo",
            width: 1000,
            height: 666
          }
        },
        {
          title: "Contacts and professional monitoring",
          text: "Agree who will follow up. Paid-plan professional monitoring reviews supported incidents and assesses possible emergency escalation under its response process.",
          image: {
            src: "/images/family-phone-happy.jpg",
            alt: "Family reviewing a phone together on a sofa",
            kind: "photo",
            width: 612,
            height: 408
          }
        },
        {
          title: "Optional permitted Ring context",
          text: "Compatible linked cameras may add permitted context during a supported active Panic only, for authorized responders. No unrestricted access or guaranteed video.",
          image: {
            src: "/assets/audience-seniors.webp",
            alt: "Older couple at home, illustrating the household setting rather than a camera feed",
            kind: "photo",
            width: 1150,
            height: 863
          }
        }
      ],
      action: {
        label: "Get MySentry",
        href: "/download"
      },
      secondaryAction: {
        label: "Review direct plans",
        href: "/pricing#pricing-plans"
      }
    },
    {
      id: "ring-linking",
      kicker: "Setup",
      title: "Before the next walk, agree who follows up.",
      text: "On the walk, your contacts have agreed who follows up on an alert and who covers if they are unavailable. Use the same plan for time alone at home. Check supported devices, permissions and connectivity first; Ring linking is optional.",
      note: "Website explanation, not an app screen.",
      layout: "steps",
      demo: "setup",
      tone: "light",
      secondaryAction: {
        label: "Read how MySentry works",
        href: "/how-it-works"
      }
    },
    {
      id: "ring-faq-and-action",
      kicker: "Your next step",
      title: "A household plan that leaves room for your routines.",
      text: "Make room for evening walks and time alone at home, with contact roles agreed in advance. Review the Ring listing and its terms; direct plans are a separate option.",
      layout: "faq",
      tone: "deep",
      image: {
        src: "/images/senior-couple-walking.jpg",
        alt: "Older couple using a phone and watch in a garden",
        kind: "photo",
        width: 1920,
        height: 1280
      },
      faqs: [
        {
          question: "Does Ring detect falls or crashes?",
          answer: "No. Supported MySentry devices provide those checks. Ring adds permitted context during a supported active Panic, not automatic fall or crash detection."
        },
        {
          question: "Does this replace emergency services or native SOS?",
          answer: "No. Call emergency services first when safe and able. Supported native Apple and Galaxy SOS remain independent of MySentry. Alert delivery, contact, dispatch and arrival are not guaranteed."
        },
        {
          question: "Is Family GPS available?",
          answer: "Family Plan GPS shows last reported location and update time, not proof of safety. Family Admin manages zones, assignments and events. Recognized crossings after activation send non-emergency notifications. Assigned children share without in-app acceptance; adult account permissions, OS permissions and connectivity apply. GPS never triggers Panic, 911, monitoring or Ring."
        },
        {
          question: "What setup does my household need?",
          answer: "Check supported devices, permissions, connectivity and your plan before use. MySentry is supplemental; Ikarya Watch is Coming Soon."
        }
      ],
      action: {
        label: "Explore MySentry for Ring",
        href: "https://ring.com/appstore/mysentry?q=mysen"
      },
      secondaryAction: {
        label: "Review direct plans",
        href: "/pricing#pricing-plans"
      }
    }
  ]
};

export default page;
