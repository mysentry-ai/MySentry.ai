import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  id: "families",
  route: "/families",
  audience: "Families with teens, partners, young adults, and older relatives",
  title: "Stay connected when it matters most.",
  description: "A family safety plan for late check-ins, everyday travel and supported emergency alerts. Family Plan GPS adds last reported locations and familiar-zone updates.",
  hero: {
    kicker: "Family safety",
    title: "Practice is over. The home-safe text still hasn't arrived.",
    text: "It's hard to focus at work while waiting for that text. MySentry supports a family safety plan you agree on together.",
    note: "Location updates depend on permissions and connectivity, not uninterrupted live tracking.",
    image: {
      src: "/performance-art/hero-mysentry-app-composite-960.02571e4f2f2d21b3.webp",
      alt: "Current MySentry phone and watch composition",
      kind: "mockup",
      width: 960,
      height: 540
    },
    primaryAction: { label: "Get MySentry", href: "/download" },
    secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" },
    proof: ["Family GPS on Family Plan", "Chosen emergency contacts"]
  },
  keyFeatures: ["Family Plan GPS", "Supported crash checks", "Agreed MeetSafe checks", "Panic and chosen contacts"],
  sections: [
    {
      id: "everyday-tension",
      title: "A missed message leaves you guessing.",
      text: "The after-practice text is missing while you're working. A new driver may be unable to call after a serious crash. An evening check-in is missed, but privacy and independence still matter.",
      layout: "stories",
      interaction: "stories",
      tone: "soft",
      cards: [
        {
          title: "After basketball practice",
          text: "You're still at work when practice ends. The home-safe text hasn't arrived, and you don't know whether your teen is still out or already home.",
          problemId: "05-01",
          image: {
            src: "/images/hero-desktop.webp",
            alt: "A multigenerational family together outdoors",
            kind: "photo",
            width: 1920,
            height: 1072
          }
        },
        {
          title: "The first solo drives",
          text: "Your teen is newly licensed. After a serious crash, they may be unable to call home or explain where they are.",
          problemId: "05-02",
          image: {
            src: "/assets/hero-young-driver.webp",
            alt: "A young driver wearing a seat belt in a car",
            kind: "photo",
            width: 540,
            height: 540
          }
        },
        {
          title: "An evening away from home",
          text: "Your young adult misses an evening check-in. You want to know whether to follow up without asking for updates all night.",
          problemId: "05-04",
          image: {
            src: "/images/cdn/hero-students-AhMp9iSA4mHvg8MTyQsypF.webp",
            alt: "Students walking together on campus, one holding a phone",
            kind: "photo",
            width: 1920,
            height: 1280
          }
        }
      ]
    },
    {
      id: "family-response",
      kicker: "Family Plan GPS",
      title: "Read the location and the update time.",
      text: "Use last reported locations on Family Plan as a starting point for checking. After activation, recognized crossings of assigned zones send push and in-app updates for Arrival, Departure or Both.",
      note: "Website illustration, not an app screen. Zone events never trigger emergency alerts.",
      layout: "split",
      demo: "family-gps",
      tone: "light"
    },
    {
      id: "independence-by-agreement",
      title: "Four tools for your family plan.",
      text: "MySentry brings Family GPS, supported crash checks, MeetSafe and Panic into one safety service, with chosen contacts and paid-plan professional monitoring for supported incidents. Everyday location updates stay separate from emergency alerts.",
      layout: "features",
      interaction: "features",
      tone: "soft",
      cards: [
        {
          title: "Family GPS for familiar places",
          text: "When pickup changes, check the last reported location and its time. Adults still coordinate the handoff; a zone update does not supervise pickup or guarantee arrival.",
          problemId: "05-03",
          image: {
            src: "/images/family-phone-happy.jpg",
            alt: "A family looking at a phone together on the sofa",
            kind: "photo",
            width: 612,
            height: 408
          }
        },
        {
          title: "Crash checks before solo trips",
          text: "Review supported device setup together before solo trips. Supported configurations may start a safety check after a serious crash; detection and dispatch are not guaranteed.",
          image: {
            src: "/images/app-home.png",
            alt: "Current MySentry home screen with Panic and emergency contacts",
            kind: "mockup",
            width: 558,
            height: 1074
          }
        },
        {
          title: "MeetSafe for evening plans",
          text: "For an evening class or campus event, agree on a MeetSafe check and who follows up. Plan together before heading out rather than requesting updates throughout the evening.",
          problemId: "05-09",
          image: {
            src: "/assets/meetsafe-mockup.svg",
            alt: "Current MySentry MeetSafe and safety check composition",
            kind: "mockup",
            width: 819,
            height: 753
          }
        },
        {
          title: "Panic and chosen contacts",
          text: "Supported manual or voice Panic starts an emergency alert. Choose contacts beforehand and review how paid-plan professional monitoring handles supported incidents.",
          image: {
            src: "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            alt: "Current MySentry Panic and emergency-contact composition",
            kind: "mockup",
            width: 960,
            height: 712
          }
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    },
    {
      id: "when-call-cannot-happen",
      title: "When calling home isn't possible.",
      text: "Agree who follows up when one contact is at work. Supported Panic, fall or crash alerts start incident review using permitted context. Verified incidents may lead to emergency escalation.",
      note: "Incident-based review, not continuous surveillance. Call emergency services first when safe and able.",
      layout: "split",
      demo: "response-flow",
      tone: "light",
      secondaryAction: { label: "How MySentry works", href: "/how-it-works" }
    },
    {
      id: "context-and-boundaries",
      title: "Set it up together.",
      text: "Check supported devices, permissions and connectivity, then agree on contacts and a backup contact. Optional compatible Ring cameras add permitted context for authorized responders only during a supported active Panic.",
      note: "Wellness signals are non-medical, not diagnosis. Ikarya Watch: Coming Soon.",
      layout: "steps",
      demo: "setup",
      tone: "soft",
      secondaryAction: { label: "See Ring setup", href: "/integrations/ring" }
    },
    {
      id: "trust-and-action",
      title: "Support for independent family routines.",
      text: "Make room for work, solo drives and evenings out, with agreed check-ins and someone named to follow up. Review Family Plan together, then download MySentry and test your supported setup.",
      layout: "closing",
      tone: "deep",
      image: {
        src: "/assets/audience-seniors.webp",
        alt: "An older couple looking at a phone together",
        kind: "photo",
        width: 1150,
        height: 863
      },
      faqs: [
        {
          question: "Who manages Family GPS zones?",
          answer: "Only Family Admin manages zones, assignments and event type. New members aren't automatically assigned. Assigned children share available location without in-app acceptance; OS permissions, connectivity and privacy apply."
        },
        {
          question: "Is an old location proof of safety?",
          answer: "No. Check its update time. Adults participate within account permissions. Initial positions, inactive zones and empty zones create no crossing events."
        },
        {
          question: "Does a zone update call for help?",
          answer: "No. Zone crossings produce push and in-app notifications only. Family GPS never triggers Panic, 911, professional monitoring or Ring."
        },
        {
          question: "What about native watch SOS?",
          answer: "Supported native Apple and Galaxy SOS remain independent options. MySentry supplements your plan; it does not replace emergency services."
        },
        {
          question: "What limits apply to alerts?",
          answer: "Setup, permissions and connectivity matter. Monitoring reviews incidents, not continuous surveillance. Detection, delivery, contact, dispatch, arrival, rescue and safety outcomes are not guaranteed."
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Review Family Plan", href: "/pricing#pricing-plans" }
    }
  ]
};

export default page;
