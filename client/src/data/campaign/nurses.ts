import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  id: "nurses",
  route: "/nurses",
  audience: "Individual nurses",
  title: "When you're alone on a visit, who do you reach?",
  description: "Personal safety backup for nurses on solo visits, busy units and the trip home, alongside workplace procedures.",
  hero: {
    kicker: "Personal safety for nurses",
    title: "When you're alone on a visit, who do you reach?",
    text: "It's harder to ask for help when you're alone or colleagues are busy. You choose your contacts. MySentry connects supported alerts with those contacts and paid-plan professional monitoring, alongside workplace procedures.",
    note: "Supported setup, permissions and connectivity apply. Call emergency services first when safe and able.",
    image: {
      src: "/images/cdn/hero-home-healthcare-FyAFPcaaseQ5VKXwe2ieTZ.webp",
      alt: "A nurse carrying a phone and visit bag at a residential doorway",
      kind: "photo",
      width: 1920,
      height: 1280
    },
    mockup: {
      src: "/images/app-home.png",
      alt: "MySentry home screen with its manual Panic control",
      kind: "mockup",
      width: 558,
      height: 1074
    },
    primaryAction: { label: "Get MySentry", href: "/download" },
    secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" },
    proof: ["Chosen contacts", "Paid-plan professional monitoring"]
  },
  keyFeatures: ["Panic Alarm", "MeetSafe check-ins", "Chosen contacts"],
  sections: [
    {
      id: "nurse-in-motion",
      kicker: "Your shift",
      title: "A visit. A unit. A quiet parking lot.",
      text: "A threatening home visit leaves no easy exit. A threatening visitor arrives while unit colleagues are occupied. After shift, you face a quiet parking lot without an agreed check-in or escort.",
      layout: "stories",
      interaction: "stories",
      tone: "light",
      cards: [
        {
          title: "Alone on a home visit",
          text: "Leaving the room is difficult, and no colleague is beside you to ask for support.",
          problemId: "04-01",
          image: {
            src: "/images/cdn/hero-home-healthcare-FyAFPcaaseQ5VKXwe2ieTZ.webp",
            alt: "A nurse at a home-visit doorway, illustrating the setting rather than an incident",
            kind: "photo",
            width: 1920,
            height: 1280
          }
        },
        {
          title: "The unit is already busy",
          text: "Nearby colleagues are occupied with patient care. Getting their attention during a threat is difficult.",
          problemId: "04-03",
          image: {
            src: "/performance-art/hero-mysentry-app-composite-960.02571e4f2f2d21b3.webp",
            alt: "MySentry phone and watch composition illustrating the supplemental alert option",
            kind: "mockup",
            width: 960,
            height: 540
          }
        },
        {
          title: "The walk to your car",
          text: "Patient care is finished, but the walk is still ahead. You haven't agreed who will check that you're home.",
          problemId: "04-04",
          image: {
            src: "/images/blog/mysentry-women-parking-lot-safety-guide-featured.jpg",
            alt: "A woman walking toward a parked car in a parking garage",
            kind: "photo",
            width: 2000,
            height: 1125
          }
        }
      ]
    },
    {
      id: "workplace-first",
      kicker: "Before you enter",
      title: "Workplace procedures come first.",
      text: "Personal alerts sit alongside screening, escorts and security. Use them only where your employer permits.",
      layout: "split",
      tone: "soft",
      image: {
        src: "/images/industries/home-healthcare.jpg",
        alt: "A nurse supporting an older woman at home",
        kind: "photo",
        width: 800,
        height: 450
      },
      cards: [
        {
          title: "Ask about the visit's risks",
          text: "A solo assignment arrives without hazard information. Ask your employer about screening and escorts before entering. MySentry does not provide those safeguards.",
          problemId: "04-02"
        },
        {
          title: "Agree who follows up",
          text: "Before a solo visit, agree who follows up on a missed checkout under workplace protocol. Set MeetSafe separately; a calendar entry alone does not trigger help.",
          problemId: "04-10"
        }
      ],
      action: { label: "For employers: worker safety demo", href: "/employers" }
    },
    {
      id: "plan-proof",
      kicker: "Your personal backup",
      title: "Three parts of your personal backup.",
      text: "Panic requests support during a threat; MeetSafe schedules checks around visits or the trip home. MySentry connects supported alerts with chosen contacts and paid-plan professional monitoring.",
      layout: "features",
      interaction: "features",
      tone: "light",
      cards: [
        {
          title: "Start a Panic Alarm",
          text: "Use supported manual or voice Panic controls to ask for help. Check your device configuration, permissions and connection before relying on them.",
          image: {
            src: "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            alt: "MySentry Panic controls and an emergency alert shown on phone and watch",
            kind: "mockup",
            width: 960,
            height: 712
          }
        },
        {
          title: "Schedule a MeetSafe check-in",
          text: "Set a check-in for a visit or the trip home. Agree with your chosen contact what to do if you miss it.",
          image: {
            src: "/assets/meetsafe-mockup.svg",
            alt: "MySentry MeetSafe composition showing a scheduled check and safety prompt",
            kind: "mockup",
            width: 819,
            height: 753
          }
        },
        {
          title: "Choose your trusted contacts",
          text: "Add the people you want involved and talk through the plan. Keep your personal safety setup separate from patient information and clinical records.",
          image: {
            src: "/images/family-phone-happy.jpg",
            alt: "A family looking at a phone together, illustrating a conversation with chosen contacts",
            kind: "photo",
            width: 612,
            height: 408
          }
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    },
    {
      id: "device-response-boundaries",
      kicker: "If an alert starts",
      title: "Who reviews an alert?",
      text: "Supported alerts involve chosen contacts and paid-plan professional monitoring, with permitted context. Verified incidents may lead to emergency escalation. Monitoring reviews alerts, not your whole shift.",
      note: "Detection, delivery, contact, dispatch, arrival and rescue are not guaranteed.",
      layout: "split",
      demo: "response-flow",
      tone: "soft",
      action: { label: "See how nurse safety works", href: "/how-it-works" }
    },
    {
      id: "shift-to-home",
      kicker: "Before your next shift",
      title: "From the visit to the trip home.",
      text: "For a solo visit, agree a check-in and who follows up if it's missed. After shift, the trip-home check is already planned, alongside any employer escort you've arranged.",
      layout: "steps",
      demo: "setup",
      tone: "light",
      cards: [
        {
          title: "1. Check your device",
          text: "Review your supported device setup and required phone link.",
          action: { label: "Travel nurse safety", href: "/nurses/travel-nurses" }
        },
        {
          title: "2. Confirm your permissions",
          text: "Check permissions and connectivity before visits.",
          action: { label: "Home-health nurse safety", href: "/nurses/home-health" }
        },
        {
          title: "3. Name your contacts",
          text: "Agree who follows up if a scheduled check is missed.",
          action: { label: "ER and trauma nurse safety", href: "/nurses/er-trauma" }
        },
        {
          title: "4. Plan your trip home",
          text: "Set a trip-home check-in and request an employer escort where available.",
          action: { label: "Night-shift nurse safety", href: "/nurses/night-shift" }
        }
      ]
    },
    {
      id: "nurse-faq",
      kicker: "Before you start",
      title: "Know the plan for your next shift.",
      text: "Focus on patient care and the trip home with an agreed follow-up plan. Check workplace fit and supported setup before downloading or choosing a plan.",
      layout: "faq",
      tone: "deep",
      image: {
        src: "/images/industries/home-healthcare.jpg",
        alt: "A nurse and an older woman during a home visit",
        kind: "photo",
        width: 800,
        height: 450
      },
      faqs: [
        {
          question: "Does this replace hospital security?",
          answer: "No. Employer procedures, screening, escorts and emergency services remain primary. MySentry is supplemental, not an employer compliance program. Never add patient information without authorization."
        },
        {
          question: "Which watch should I check?",
          answer: "Supported Apple Watch and Samsung Galaxy Watch configurations differ. Review your model and phone link. Native Apple and Galaxy SOS remain useful and separate. Ikarya Watch: Coming Soon."
        },
        {
          question: "Does Family GPS replace an alert?",
          answer: "No. On the Family Plan, it shows last-reported location and update time, plus subsequent recognized crossings of Admin-assigned zones. Child sharing follows assignment automatically, without separate in-app acceptance; adult account permissions, OS permissions and connectivity apply. GPS updates and zones never trigger Panic, 911, professional monitoring or Ring."
        },
        {
          question: "Does Ring give access to cameras?",
          answer: "Only permitted context from linked compatible cameras for authorized responders during a supported active Panic. No arbitrary camera access or automatic escalation from camera events."
        }
      ],
      action: { label: "Get MySentry", href: "/download" },
      secondaryAction: { label: "Choose your plan", href: "/pricing#pricing-plans" }
    }
  ]
};

export default page;
