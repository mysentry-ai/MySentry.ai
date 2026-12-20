import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  "id": "independent-seniors",
  "route": "/seniors",
  "audience": "Independent older adults",
  "title": "Keep your independence. Have a plan for getting help.",
  "description": "A practical MySentry safety plan for independent older adults who use a phone and may use a supported watch.",
  "hero": {
    "kicker": "For independent living",
    "title": "Keep your independence when the phone is out of reach.",
    "text": "You want support without giving up control. MySentry connects supported alerts to chosen contacts and professional monitoring included in all paid plans.",
    "note": "Setup, permissions and connectivity apply. Detection, contact and rescue are not guaranteed. MySentry supplements emergency services.",
    "image": {
      "src": "/images/senior-couple-walking.jpg",
      "alt": "Older adults enjoying their garden with a phone and watch",
      "kind": "photo",
      "width": 1920,
      "height": 1280
    },
    "mockup": {
      "src": "/images/app-home.png",
      "alt": "MySentry home screen with its manual Panic control",
      "kind": "mockup",
      "width": 558,
      "height": 1074
    },
    "primaryAction": { "label": "Get MySentry", "href": "/download" },
    "secondaryAction": { "label": "Choose your plan", "href": "/pricing#pricing-plans" },
    "proof": ["No extra device for core phone tools", "Compatible watch optional"]
  },
  "keyFeatures": [
    "Manual or voice Panic",
    "Supported fall checks",
    "Paid-plan 24/7 professional monitoring"
  ],
  "sections": [
    {
      "id": "nighttime-fall",
      "problemId": "02-01",
      "kicker": "Your everyday routines",
      "title": "When help is hard to reach",
      "text": "A night-time loss of balance leaves the phone across the room. A garden stumble happens with the phone indoors. A bathroom fall goes unheard behind a closed door.",
      "layout": "stories",
      "interaction": "stories",
      "tone": "soft",
      "cards": [
        {
          "title": "Between bed and bathroom",
          "text": "You get up at night, lose your balance and find the phone still charging across the room.",
          "problemId": "02-01",
          "image": {
            "src": "/assets/audience-seniors.webp",
            "alt": "Older couple reviewing a phone together at home",
            "kind": "photo",
            "width": 1150,
            "height": 863
          }
        },
        {
          "title": "Out in the garden",
          "text": "You're outside with the dog when you stumble on uneven ground. The phone is indoors.",
          "problemId": "02-03",
          "image": {
            "src": "/images/senior-couple-walking.jpg",
            "alt": "Older couple using a phone and watch in their garden",
            "kind": "photo",
            "width": 1920,
            "height": 1280
          }
        },
        {
          "title": "Behind a closed bathroom door",
          "text": "You fall in the bathroom with nobody nearby to hear. Family may not check in until later.",
          "problemId": "02-04",
          "image": {
            "src": "/performance-art/hero-mysentry-app-composite-960.02571e4f2f2d21b3.webp",
            "alt": "Current MySentry phone and watch composition showing safety tools",
            "kind": "mockup",
            "width": 960,
            "height": 540,
            "caption": "Current safety tools."
          }
        }
      ]
    },
    {
      "id": "outside-time",
      "problemId": "02-03",
      "kicker": "One connected safety service",
      "title": "Ask for help. Know what follows.",
      "layout": "features",
      "interaction": "features",
      "tone": "light",
      "cards": [
        {
          "title": "Start a Panic alert",
          "text": "Use supported manual or voice Panic on your phone. MySentry connects the alert to chosen contacts and paid-plan monitoring, with permitted incident context.",
          "image": {
            "src": "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            "alt": "Current MySentry Panic and emergency contact composition",
            "kind": "mockup",
            "width": 960,
            "height": 712
          }
        },
        {
          "title": "Review supported fall checks",
          "text": "An optional compatible watch may begin a fall check. Device support, wear, setup and the required phone connection matter; not every fall is detected.",
          "image": {
            "src": "/images/senior-watch-happy.jpg",
            "alt": "Older adult checking a smartwatch outdoors",
            "kind": "photo",
            "width": 612,
            "height": 408
          }
        },
        {
          "title": "Review professional monitoring",
          "text": "Paid-plan 24/7 professional monitoring reviews supported incidents and permitted context. Verified emergencies may lead to escalation through the applicable response process.",
          "image": {
            "src": "/images/feature-monitoring.jpg",
            "alt": "Illustrative photo of people wearing telephone headsets",
            "kind": "photo",
            "width": 680,
            "height": 400,
            "caption": "Illustrative photo, not the MySentry team."
          }
        }
      ],
      "action": { "label": "Get MySentry", "href": "/download" },
      "secondaryAction": { "label": "Choose your plan", "href": "/pricing#pricing-plans" }
    },
    {
      "id": "chores-on-your-terms",
      "problemId": "02-08",
      "kicker": "Before an alert",
      "title": "Agree who follows up",
      "text": "Check your supported setup and permissions. Choose contacts, agree who follows up after an alert and discuss access to your home. Keep the required phone connection.",
      "note": "Contact and building entry are not guaranteed.",
      "layout": "steps",
      "demo": "setup",
      "tone": "soft",
      "secondaryAction": { "label": "See how it works", "href": "/how-it-works" }
    },
    {
      "id": "response-plan",
      "problemId": "02-12",
      "kicker": "Your ordinary day",
      "title": "A morning check-in, then your garden routine",
      "text": "Agree a morning check-in rather than leaving family to guess when to call. Choose who follows up if it's missed. Monitoring reviews supported alerts, not your whole day.",
      "note": "Ordinary missed calls do not escalate. No medical diagnosis or prediction.",
      "layout": "steps",
      "demo": "response-flow",
      "tone": "light",
      "action": { "label": "Review plans", "href": "/pricing#pricing-plans" }
    },
    {
      "id": "independent-without-surveillance",
      "kicker": "Optional Family GPS",
      "title": "Share location on your terms",
      "text": "Check the update time beside the last reported location. On Family Plan, Family Admin manages zones, assignments and Arrival/Departure/Both events. Subsequent recognized crossings after activation send push and in-app notifications.",
      "note": "Adults participate within account permissions; assigned children share available location without in-app acceptance. New members need assignment. Initial positions and inactive or empty zones create no events. OS permissions and connectivity apply. GPS never triggers Panic, 911, monitoring or Ring.",
      "layout": "split",
      "demo": "family-gps",
      "tone": "soft",
      "secondaryAction": { "label": "Planning for an older parent?", "href": "/safety-for/aging-parents" }
    },
    {
      "id": "questions-and-next-step",
      "kicker": "Review setup and contact roles together",
      "title": "Keep your home and garden routines on your terms",
      "layout": "faq",
      "tone": "light",
      "image": {
        "src": "/assets/audience-seniors.webp",
        "alt": "Older couple choosing their phone setup together",
        "kind": "photo",
        "width": 1150,
        "height": 863
      },
      "faqs": [
        {
          "question": "Do I need a watch?",
          "answer": "No. Core tools use supported phone controls. An optional compatible watch needs the required setup and phone connection. Ikarya Watch is Coming Soon, not a standalone option today."
        },
        {
          "question": "Does it detect every fall?",
          "answer": "No. Device support, wear, setup, permissions and connectivity matter. A stair fall may not meet detection criteria."
        },
        {
          "question": "What should I do in an emergency?",
          "answer": "Call 911 first when safe and able. MySentry supplements emergency services. Supported native Apple or Galaxy SOS remains separate from MySentry."
        },
        {
          "question": "Is monitoring continuous surveillance?",
          "answer": "No. Monitoring reviews supported incidents and alerts. Detection, delivery, response, dispatch, arrival and timing are not guaranteed. MySentry does not prevent emergencies or guarantee safety."
        },
        {
          "question": "Do Ring cameras or GPS call for help?",
          "answer": "GPS never starts emergency response. Linked compatible Ring cameras provide permitted context for authorized responders during a supported active Panic only, not camera-event escalation."
        }
      ],
      "action": { "label": "Get MySentry", "href": "/download" },
      "secondaryAction": { "label": "Choose your plan", "href": "/pricing#pricing-plans" }
    }
  ]
};

export default page;
