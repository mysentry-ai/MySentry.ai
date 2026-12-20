import type { CampaignPageData } from "@/components/campaign/types";

const page: CampaignPageData = {
  "id": "employers",
  "route": "/employers",
  "audience": "Employers and lone-worker teams",
  "title": "Who follows up when your lone worker misses a check-in?",
  "description": "Add scheduled checks and supported alerts to your lone-worker safety plan, with chosen contacts and professional monitoring included in all paid plans.",
  "hero": {
    "kicker": "For lone-worker teams",
    "title": "Who follows up when your lone worker misses a check-in?",
    "text": "A solo visit ends, but departure is unconfirmed. Agree who follows up, with MySentry as a supplemental part of your lone-worker safety plan.",
    "note": "Supported devices, permissions, connectivity and agreed setup are required.",
    "image": {
      "src": "/images/cdn/hero-employers-WnPSZ2hE3S9vMko2bCkbw7.webp",
      "alt": "Construction worker checking a phone at a worksite",
      "kind": "photo",
      "width": 1920,
      "height": 1280
    },
    "mockup": {
      "src": "/images/app-home.png",
      "alt": "Current MySentry home screen with Panic and emergency contacts",
      "kind": "mockup",
      "width": 558,
      "height": 1074
    },
    "primaryAction": {
      "label": "Request a demo",
      "href": "#demo"
    },
    "secondaryAction": {
      "label": "Worker safety one-pager",
      "href": "/resources/employer-one-pager"
    },
    "proof": [
      "Scheduled MeetSafe checks",
      "Supported phone and watch alerts"
    ]
  },
  "keyFeatures": [
    "MeetSafe scheduled checks",
    "Supported Panic Alarm",
    "Chosen contacts and professional review"
  ],
  "sections": [
    {
      "id": "solo-visit",
      "kicker": "The workday",
      "title": "Three gaps in a lone-worker shift",
      "text": "A solo visit ends at 4 p.m., but departure is unconfirmed. A worker faces a known visit hazard without risk information or an escort. Two supervisors each expect the other to call back.",
      "layout": "stories",
      "interaction": "stories",
      "tone": "light",
      "cards": [
        {
          "title": "Departure is unconfirmed at 4 p.m.",
          "text": "From the desk, a visit running late and a worker needing help look the same when departure is unconfirmed.",
          "problemId": "08-01",
          "image": {
            "src": "/images/cdn/hero-home-healthcare-FyAFPcaaseQ5VKXwe2ieTZ.webp",
            "alt": "Home-health nurse with a phone and bag at a doorway",
            "kind": "photo",
            "width": 1920,
            "height": 1280
          }
        },
        {
          "title": "A known hazard before the visit",
          "text": "The visit has known violence hazards. Without risk information or an escort, the worker faces those hazards alone.",
          "problemId": "08-02",
          "image": {
            "src": "/images/industries/home-healthcare.jpg",
            "alt": "Home-care worker supporting an older adult during an ordinary visit",
            "kind": "photo",
            "width": 800,
            "height": 450
          }
        },
        {
          "title": "Two supervisors, nobody calls back",
          "text": "An urgent alert arrives. Each supervisor expects the other to call back, leaving follow-up unassigned.",
          "problemId": "08-10",
          "image": {
            "src": "/images/cdn/hero-lone-worker-JfxZMZUbkeVn8y8gsYxau5.webp",
            "alt": "Lone worker looking at a phone outside a warehouse",
            "kind": "photo",
            "width": 1920,
            "height": 1280
          }
        }
      ]
    },
    {
      "id": "before-the-visit",
      "problemId": "08-02",
      "kicker": "Before the visit",
      "title": "Agree the plan with your worker",
      "text": "You need clear follow-up; your worker needs room to do the job. MySentry's connected safety service links scheduled checks, supported Panic alerts and chosen contacts, with professional incident review included in all paid plans.",
      "layout": "split",
      "demo": "setup",
      "tone": "soft",
      "note": "Screen visits and arrange escorts and training first. MySentry does not replace workplace controls or certify compliance."
    },
    {
      "id": "one-owner",
      "problemId": "08-10",
      "kicker": "When an alert arrives",
      "title": "At 4 p.m., follow-up has an owner",
      "text": "In an agreed routine, the worker checks in after the visit. If confirmation is missing, the named supervisor follows your contact order rather than assuming a colleague will call. Explore the illustrative alert handoff.",
      "layout": "steps",
      "demo": "response-flow",
      "tone": "light",
      "note": "Detection, contact and rescue are not guaranteed. Call emergency services first when safe and able."
    },
    {
      "id": "supplemental-layer",
      "kicker": "Your worker's safety backup",
      "title": "Choose the support that fits the shift",
      "text": "Choose checks, alerts and contacts with the worker.",
      "layout": "features",
      "interaction": "features",
      "tone": "soft",
      "cards": [
        {
          "title": "Schedule a MeetSafe check",
          "text": "Set a MeetSafe check for the end of a solo visit or shift. Name who follows up if confirmation is missing, alongside your workplace procedure.",
          "note": "A missed check does not guarantee emergency response.",
          "image": {
            "src": "/assets/meetsafe-mockup.svg",
            "alt": "Genuine MySentry MeetSafe scheduled check composition",
            "kind": "mockup",
            "width": 819,
            "height": 753
          }
        },
        {
          "title": "Start a supported Panic alert",
          "text": "Use supported manual or voice Panic controls to request help. Confirm the phone or compatible watch setup, permissions and connection first.",
          "image": {
            "src": "/performance-art/panic-and-emergency-contacts-mockup-960.24e5a46b1f79d15c.webp",
            "alt": "Genuine MySentry Panic and emergency-contact composition",
            "kind": "mockup",
            "width": 960,
            "height": 712
          }
        },
        {
          "title": "Choose contacts and professional review",
          "text": "Choose contacts with the worker. Professional monitoring, included in all paid plans, reviews supported incident alerts. This is not continuous workforce surveillance.",
          "image": {
            "src": "/images/cdn/hero-lone-worker-JfxZMZUbkeVn8y8gsYxau5.webp",
            "alt": "Worker using a phone outside a warehouse",
            "kind": "photo",
            "width": 1920,
            "height": 1280
          }
        }
      ],
      "action": {
        "label": "Request a demo",
        "href": "#demo"
      },
      "secondaryAction": {
        "label": "See the supported setup",
        "href": "/how-it-works"
      }
    },
    {
      "id": "field-cases",
      "kicker": "Between appointments",
      "title": "Plan for the road",
      "text": "For travel, agree on alternate communications and a post-crash plan.",
      "layout": "stories",
      "interaction": "stories",
      "tone": "light",
      "cards": [
        {
          "title": "Reception drops between rural jobs",
          "text": "Poor reception may interrupt the agreed check-in between rural jobs. Agree on alternate communications for the check-in owner. MySentry does not track offline workers.",
          "problemId": "08-05",
          "image": {
            "src": "/images/cdn/hero-lone-worker-JfxZMZUbkeVn8y8gsYxau5.webp",
            "alt": "Lone field worker using a phone outside a workplace",
            "kind": "photo",
            "width": 1920,
            "height": 1280
          }
        },
        {
          "title": "A lone driver cannot call",
          "text": "A crash leaves a lone driver unable to call. Confirm supported crash checks alongside your post-crash plan; not every crash is detected.",
          "problemId": "08-06",
          "image": {
            "src": "/images/cdn/hero-employers-WnPSZ2hE3S9vMko2bCkbw7.webp",
            "alt": "Field worker checking a phone at a job site",
            "kind": "photo",
            "width": 1920,
            "height": 1280
          }
        }
      ]
    },
    {
      "id": "fit-and-next-step",
      "kicker": "Next step",
      "title": "Independent work with clear follow-up roles",
      "text": "The goal is a shift where workers know the plan and supervisors know who follows up. Bring one actual shift to the demo to review devices, roles and written pilot terms.",
      "layout": "closing",
      "tone": "deep",
      "image": {
        "src": "/images/cdn/hero-home-healthcare-FyAFPcaaseQ5VKXwe2ieTZ.webp",
        "alt": "Home-health nurse preparing for a visit with a phone",
        "kind": "photo",
        "width": 1920,
        "height": 1280
      },
      "faqs": [
        {
          "question": "Does this replace workplace controls?",
          "answer": "No. Screening, escorts, training and emergency procedures stay with you. MySentry is supplemental, without promises of compliance, injury reduction or insurance savings."
        },
        {
          "question": "What does a worker need?",
          "answer": "Confirm supported devices, permissions, connectivity and worker consent. Native Apple and Galaxy SOS remain independent options; MySentry does not replace them."
        },
        {
          "question": "Is response guaranteed?",
          "answer": "No. Paid-plan monitoring reviews supported incidents. Detection, delivery, contact, dispatch, arrival, rescue and outcomes are not guaranteed. MySentry does not replace emergency services."
        },
        {
          "question": "Is Family GPS workforce tracking?",
          "answer": "No. Family Plan GPS shows last reported location, update time and recognized zone crossings. Only the Family Admin manages zones, assignments and event types. Assigned children share available location without in-app acceptance; adult account permissions, OS permissions, connectivity and privacy apply. Zone notifications never trigger Panic, emergency services, professional monitoring or Ring."
        },
        {
          "question": "When is Ring context shared?",
          "answer": "Linked compatible cameras share permitted context with authorized responders only during a supported active Panic. Camera events do not trigger access."
        }
      ],
      "action": {
        "label": "Request a demo",
        "href": "#demo"
      },
      "secondaryAction": {
        "label": "Worker safety one-pager",
        "href": "/resources/employer-one-pager"
      }
    }
  ]
};

export default page;
