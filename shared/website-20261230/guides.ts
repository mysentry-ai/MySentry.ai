import {
  action,
  escapeHtml,
  faqs,
  renderApprovedPage,
  steps,
  TRIAL_CTA,
  type ApprovedPage,
} from "./template";
import { agingChecklistCaptureHtml } from "./capture";

/** Existing guide copy is preserved here, not rewritten for the rebuild. */
export type GuideContent = {
  seoTitle: string;
  seoDescription: string;
  canonical: string;
  label: string;
  h1: string;
  h1Sub?: string;
  heroDescription?: string;
  heroImage?: string;
  problem: string;
  empathy: string;
  steps: { title: string; description: string }[];
  primaryCta: { text: string; href: string };
  secondaryCta?: { text: string; href: string };
  directAnswer: string;
  howItWorks: string[];
  afterAlert: string[];
  bestFor: string[];
  notIdealFor: string[];
  keyTakeaways: string[];
  faqs: { question: string; answer: string }[];
  setupRequirements: {
    devices: string;
    permissions: string;
    connectivity: string;
    limitations: string;
  };
  proofBlocks: { claim: string; detail: string }[];
  relatedLinks: { text: string; href: string }[];
};

const sharedSetup = {
  devices: "MySentry starts with a supported smartphone. Wearable controls and device-detected events depend on supported models and configuration.",
  permissions: "Choose the permissions that fit the workflow. Notifications, location, motion, background activity, microphone, camera, and contacts are used only by supported features you enable.",
  connectivity: "Alerts and shared context need an available supported network connection. Keep a local backup for disconnected locations.",
  limitations: "Check supported devices, app state, permissions, connectivity, plan, region, and service availability before relying on a workflow.",
};

const sharedAfterAlert = [
  "The user may cancel or close a supported alert when safe and able to respond.",
  "Configured contacts may receive supported notifications and permitted context for that workflow.",
  "Professional monitoring may attempt contact and coordinate appropriate next steps when available for the configured workflow.",
  "Call local emergency services directly whenever it is safe and appropriate. Timing, response, and arrival are not guaranteed.",
];

const agingInPlace: GuideContent = {
  seoTitle: "Aging in Place Safety Checklist for Older Adults and Families | MySentry",
  seoDescription: "Use a respectful room-by-room checklist to plan home safety, communication, support, technology, privacy, and emergency contacts together.",
  canonical: "https://mysentry.ai/guides/aging-in-place-checklist",
  label: "Aging in Place Guide",
  h1: "An Aging in Place Checklist to Complete Together",
  h1Sub: "Protect independence by planning with the older adult, not around them.",
  heroDescription: "Use the checklist to organize the home, family contacts, routines, professional guidance, and supported MySentry safety tools around the older adult's goals.",
  heroImage: "/images/cdn/hero-family-multigenerational-E2GoJdiP8d3vSnxHi3L9fP.webp",
  problem: "Aging in place involves more than buying a device. Lighting, floors, stairs, bathrooms, transportation, medications, communication, nearby support, privacy, and emergency information all shape the plan.",
  empathy: "Older adults and families may agree on the goal but differ on how much support feels useful. A written, consent-based checklist keeps expectations visible and independence at the center.",
  steps: [
    { title: "Start with goals and consent", description: "Ask what independence means to the older adult, which routines matter, who should participate, and what information they want to share." },
    { title: "Review the home and routine", description: "Walk through entrances, lighting, floors, stairs, bathrooms, transportation, phones, charging, and nearby help with appropriate professionals." },
    { title: "Write and practice the plan", description: "Document contacts, clinician-managed information, check-in expectations, emergency steps, technology requirements, and a backup for device or connection problems." },
  ],
  primaryCta: { text: "Review the Senior Decision Guide", href: "/use-cases/medical-alert-app-for-seniors" },
  secondaryCta: { text: "Explore Senior Safety", href: "/seniors" },
  directAnswer: "An aging-in-place safety checklist is a consent-based review of the home, routines, contacts, professional guidance, transportation, technology, privacy, and emergency steps that support an older adult's goals. MySentry is a family safety and health monitoring service that may supplement that plan with supported alerts, Safety Checks, trusted contacts, supported fall checks, and 24/7 professional monitoring included with all paid plans. It does not replace clinical care, home modifications, supervision, emergency services, or local support.",
  howItWorks: [
    "Discuss goals, routines, concerns, privacy expectations, and preferred support with the older adult.",
    "Review regularly used areas for lighting, trip hazards, access, communication, and tasks that may need a repair, adaptation, or professional assessment.",
    "Organize medication and health questions with qualified clinicians or pharmacists rather than relying on an app to manage care.",
    "Write contacts, transportation options, check-in expectations, direct emergency steps, and technology backups.",
  ],
  afterAlert: sharedAfterAlert,
  bestFor: ["Older adults participating in their own planning", "Families coordinating practical, consent-based support", "Caregivers documenting contacts, routines, and backups"],
  notIdealFor: ["Replacing clinical or home-safety assessment", "Making decisions without the older adult when they are able to participate", "Treating technology as a substitute for repairs, care, supervision, or local help"],
  keyTakeaways: ["Independence, dignity, privacy, and consent belong in the checklist.", "Combine environment, people, professional guidance, routines, and technology.", "MySentry adds supported alerts, wellness context, and trusted contacts to the plan, subject to device, permissions, connectivity, and service requirements."],
  faqs: [
    { question: "Who should complete the checklist?", answer: "The older adult should participate whenever possible. Family, caregivers, clinicians, pharmacists, therapists, home-safety professionals, and local support organizations may contribute within their roles." },
    { question: "What rooms should we review?", answer: "Review entrances, hallways, bedrooms, bathrooms, kitchen, stairs, outdoor paths, and any area used regularly. Consider lighting, floors, reach, access, communication, and routine." },
    { question: "Does an app prevent falls?", answer: "No. MySentry does not prevent falls. Supported devices may identify some fall-like events and begin a supported check, but no system detects every event." },
    { question: "How should family support respect privacy?", answer: "Agree on contacts, situations, permissions, information sharing, and review dates with the older adult. MySentry does not describe unrestricted continuous access to private wellness data." },
  ],
  setupRequirements: sharedSetup,
  proofBlocks: [
    { claim: "Consent comes first", detail: "The older adult helps choose contacts, routines, permissions, and the technology they want to use." },
    { claim: "Technology is one layer", detail: "The checklist also covers the home, professional guidance, transportation, local support, and direct emergency steps." },
    { claim: "Practice the workflow", detail: "A realistic plan includes device use, charging, permissions, connection, contacts, and a backup." },
  ],
  relatedLinks: [
    { text: "Senior Safety Service Guide", href: "/use-cases/medical-alert-app-for-seniors" },
    { text: "Senior Safety Planning", href: "/guides/senior-safety-planning" },
    { text: "Wearable Fall Detection Limits", href: "/guides/wearable-fall-detection-limitations" },
    { text: "Compare Plans", href: "/pricing" },
  ],
};

const familyPrivacy: GuideContent = {
  seoTitle: "Family Safety Without Constant Tracking | MySentry",
  seoDescription: "Build consent-based family safety routines with agreed check-ins, trusted contacts, situational sharing, and clear privacy boundaries.",
  canonical: "https://mysentry.ai/guides/family-safety-without-constant-tracking",
  label: "Family Safety and Privacy Guide",
  h1: "Family Safety Does Not Have to Mean Constant Tracking",
  h1Sub: "Agree on the moments that need support, the information to share, and when the routine ends.",
  heroDescription: "MySentry helps families set up purpose specific check-ins, trusted contacts, permissions, and supported alerts for the moments they agree need extra support.",
  heroImage: "/images/cdn/hero-family-safety-mefr82ZSQwHKQykhJyfmsj.webp",
  problem: "During a commute, trip, late arrival, first drive, or time alone, families need a shared plan for who checks in, what information is useful, and what happens if the response does not come. Without that agreement, location access may create confusion as well as reassurance.",
  empathy: "Caring for one another and respecting privacy work best when the family agrees on the moment, the people involved, the information shared, and how the plan ends or changes.",
  steps: [
    { title: "Name the situation", description: "Define the moments that need a check-in, such as arriving home, completing a trip, meeting someone, or returning from an activity." },
    { title: "Agree on contacts and information", description: "Choose who participates, what a missed check-in means, which permissions fit, and when situational sharing should stop." },
    { title: "Practice and revisit", description: "Test the workflow, document a backup for device or network problems, and review the agreement as routines and needs change." },
  ],
  primaryCta: { text: "Review Family Plans", href: "/pricing#pricing-plans" },
  secondaryCta: { text: "Explore Family Safety", href: "/families" },
  directAnswer: "A family safety routine starts with an agreed situation, check in, trusted contact, supported alert workflow, and clear privacy boundary. MySentry is a family safety and health monitoring service with configured tools for those moments and 24/7 professional monitoring included with all paid plans, subject to the plan, device, settings, permissions, app state, connectivity, region, and service availability.",
  howItWorks: ["Discuss the purpose with each family member who is able to participate.", "Choose a supported Safety Check, Panic Alarm, contact, or alert workflow for the situation.", "Enable only the permissions and sharing appropriate for the agreed purpose.", "Document what a missed response means and when someone should call directly."],
  afterAlert: sharedAfterAlert,
  bestFor: ["Families who want agreed check-ins for specific moments", "Parents and older teens discussing independence and privacy", "Adults coordinating consent-based support with relatives"],
  notIdealFor: ["Secret monitoring or unrestricted information access", "Parental-control, speed-monitoring, or driving-telemetry expectations", "Replacing direct family communication or emergency services"],
  keyTakeaways: ["Start with a shared purpose, not a tracking feature.", "Choose the minimum information and duration that fit.", "Revisit the agreement as independence, routines, and devices change."],
  faqs: [
    { question: "Does family safety work without constant location sharing?", answer: "Yes. Families may use agreed check-ins, trusted contacts, and supported context during specific workflows rather than making continuous access the default." },
    { question: "Does MySentry support secret monitoring of a teen?", answer: "This guide does not recommend secret monitoring. Use should follow applicable law, account roles, supported features, age requirements, household agreements, and consent where required." },
    { question: "Does MySentry provide driving speed reports?", answer: "This page does not claim speed monitoring, driving scores, or continuous driving telemetry. Review current product documentation for supported features." },
    { question: "What should happen after a missed check-in?", answer: "Agree on a contact sequence, direct calls, nearby help, and when to contact local emergency services. Do not rely on a single notification." },
  ],
  setupRequirements: sharedSetup,
  proofBlocks: [
    { claim: "Situation-specific planning", detail: "The family defines the event, contact expectations, and information that fit the moment." },
    { claim: "Permission-based sharing", detail: "Supported context depends on settings, permissions, plan, device, and active workflow." },
    { claim: "Agreements may change", detail: "A useful family routine is reviewed as needs, independence, roles, and technology change." },
  ],
  relatedLinks: [
    { text: "Family Safety Service", href: "/use-cases/family-safety-app" },
    { text: "Family Connectivity", href: "/features/family-connectivity" },
    { text: "Teen Driver Safety", href: "/use-cases/teen-driver-safety" },
    { text: "Compare Plans", href: "/pricing" },
  ],
};

const nightShiftNurse: GuideContent = {
  seoTitle: "Night Shift Nurse Safety Checklist for Parking and Commutes | MySentry",
  seoDescription: "Plan transitions before and after a nursing shift with workplace procedures, parking, communication, and fatigue-aware commute decisions.",
  canonical: "https://mysentry.ai/guides/night-shift-nurse-safety-checklist",
  label: "Night Shift Nurse Guide",
  h1: "Plan the Shift, the Parking Route, and the Trip Home",
  h1Sub: "A personal safety checklist should reinforce workplace procedures and fatigue-aware decisions.",
  heroDescription: "Use a repeatable plan for arrival, handoff, access, parking, communication, and the commute before an urgent concern changes the moment.",
  heroImage: "/images/cdn/hero-lone-worker-JfxZMZUbkeVn8y8gsYxau5.webp",
  problem: "Night-shift nurses may move through quieter entrances, parking areas, public transit, or long commutes while staffing, visibility, transportation, and alertness vary.",
  empathy: "A checklist cannot remove those risks. It may make employer procedures, communication steps, transportation choices, and personal-safety tools easier to review before the end of a demanding shift.",
  steps: [
    { title: "Prepare before the shift", description: "Review approved entrances, parking or transit, security contacts, charging, transportation, and employer escort and reporting procedures." },
    { title: "Use facility procedures", description: "Follow staffing, duress, de-escalation, security, incident-reporting, and access-control processes. MySentry does not replace them." },
    { title: "Reassess before leaving", description: "Consider alertness, route, lighting, escort options, transportation alternatives, and direct contact before beginning the trip home." },
  ],
  primaryCta: { text: "Explore Night Shift Safety", href: "/nurses/night-shift" },
  secondaryCta: { text: "Review Plans", href: "/pricing" },
  directAnswer: "A night-shift nurse safety checklist is a repeatable plan for workplace procedures, access, parking or transit, communication, alertness, and the commute. MySentry may add a supported Panic Alarm, scheduled Safety Check, and trusted contacts, but it does not replace employer policy, security, clinical judgment, transportation decisions, or emergency services.",
  howItWorks: ["Save facility security, supervisor, transportation, and personal contact information.", "Confirm approved routes and use available escort procedures when appropriate.", "Follow workplace violence prevention, duress, de-escalation, reporting, and emergency procedures.", "Before leaving, reassess whether you are able to travel safely and use an appropriate alternative if not."],
  afterAlert: ["Use facility duress, security, and emergency procedures first when appropriate.", ...sharedAfterAlert.slice(1)],
  bestFor: ["Nurses reviewing parking, transit, and commute routines", "Travel and home-health nurses adapting to unfamiliar locations", "Teams discussing how personal tools fit employer procedures"],
  notIdealFor: ["Replacing training, staffing, security, escorts, or reporting", "Diagnosing fatigue or fitness to drive", "Guaranteeing prevention, contact, escalation, response, or outcome"],
  keyTakeaways: ["The checklist begins with employer procedures and judgment.", "Parking and the commute are separate planning moments from bedside work.", "Do not drive if you are not able to do so safely. Use an appropriate alternative."],
  faqs: [
    { question: "How does MySentry fit with a hospital duress system?", answer: "Follow facility duress, security, emergency, and reporting procedures. MySentry may add personal alerts, Safety Checks, permitted context, and contacts for approved situations." },
    { question: "What should I check before walking to parking?", answer: "Review the approved route, lighting, access, security or escort options, transportation, phone battery, connection, and employer procedures." },
    { question: "Does an app determine whether I am too tired to drive?", answer: "No. MySentry does not diagnose fatigue or determine fitness to drive. If you are not able to travel safely, use an appropriate alternative." },
    { question: "Will an alert guarantee that security or police arrive?", answer: "No. Alert delivery, contact, escalation, third-party response, arrival, and outcome are not guaranteed." },
  ],
  setupRequirements: sharedSetup,
  proofBlocks: [
    { claim: "Employer procedures remain primary", detail: "Facility security, duress, training, reporting, staffing, and emergency procedures are not replaced by an app." },
    { claim: "Transitions deserve a plan", detail: "Arrival, parking, transit, and the commute have different conditions from the clinical unit." },
    { claim: "A supported alert connects people and context", detail: "A supported alert may connect the nurse, configured contacts, and permitted context, subject to device, permission, connection, plan, and service conditions." },
  ],
  relatedLinks: [
    { text: "Night Shift Nurses", href: "/nurses/night-shift" },
    { text: "ER and Trauma Nurses", href: "/nurses/er-trauma" },
    { text: "Travel Nurses", href: "/nurses/travel-nurses" },
    { text: "Panic Alarm Service", href: "/features/panic-button-app" },
  ],
};

const wearableLimits: GuideContent = {
  seoTitle: "Wearable Fall Detection: Capabilities and Limitations | MySentry",
  seoDescription: "Understand what supported consumer devices may detect, why events may be missed, and which settings, permissions, wearing conditions, and connections matter.",
  canonical: "https://mysentry.ai/guides/wearable-fall-detection-limitations",
  label: "Wearable Fall Detection Guide",
  h1: "Fall Detection May Help, but It Cannot Detect Every Fall",
  h1Sub: "Device, sensors, setup, wearing conditions, event motion, app state, and connectivity all matter.",
  heroDescription: "Use this guide to check whether a supported phone or watch fits your safety plan, what a fall alert may do, and what your family still needs to decide.",
  heroImage: "/images/happy-senior-watch-800w.jpg",
  problem: "A fall may happen while a phone or watch is out of reach or not being worn or carried as intended. Sensor patterns vary, and settings or connectivity may be unavailable, so a real fall may not match the event a device is designed to recognize.",
  empathy: "A useful decision starts with the person, the device, and the response plan. Fall detection may add a useful layer, but it does not replace direct emergency action, clinical assessment, or a complete safety plan.",
  steps: [
    { title: "Check the person and device", description: "Confirm the supported phone or watch model, software, app version, region, settings, permissions, battery, and wearing requirements before relying on a workflow." },
    { title: "Walk through a possible alert", description: "Review what may start a check, how the wearer may respond or cancel, what configured contacts may receive, and when direct emergency action is needed." },
    { title: "Plan for the missed event", description: "Keep local emergency numbers, nearby contacts, appropriate home changes, professional guidance, and a backup for a dead battery, unavailable connection, or device left behind." },
  ],
  primaryCta: { text: "Review Fall Detection", href: "/features/fall-detection-app" },
  secondaryCta: { text: "Check Wearable Options", href: "/integrations/apple-watch" },
  directAnswer: "Wearable fall detection uses supported device sensors and software to identify some fall-like motion patterns. It may miss an event or identify non-fall motion. Behavior varies by device, model, software, configuration, permissions, wearing conditions, event characteristics, app state, connection, plan, region, and service availability. MySentry is not a medical device and does not guarantee detection or response.",
  howItWorks: ["A supported device observes supported motion or sensor information.", "A qualifying pattern may begin a safety-check workflow when the integration and plan support it.", "The user may be asked to respond, cancel, or provide context when safe and able.", "A missed event, false alert, permission problem, battery issue, or unavailable connection remains possible."],
  afterAlert: sharedAfterAlert,
  bestFor: ["People comparing supported phone and wearable fall detection", "Older adults and families building a broader plan", "Users willing to confirm setup, wearing, battery, permissions, and connectivity before relying on an alert workflow"],
  notIdealFor: ["Replacing clinical assessment, prevention, supervision, or prescribed equipment", "Assuming every fall will be detected", "Presenting unverified Oura or WHOOP integrations as available"],
  keyTakeaways: ["Treat fall detection as one layer in a broader safety plan, not the whole plan.", "Check the device, settings, wearing, battery, permissions, and connection before relying on an alert workflow.", "MySentry connects supported alerts with user response, trusted contacts, and direct emergency planning as part of that broader plan."],
  faqs: [
    { question: "Why might a wearable miss a fall?", answer: "The motion may not match a supported pattern, the device may not be carried or worn as expected, or settings, permissions, battery, app state, software, or connectivity may affect the workflow." },
    { question: "Might fall detection produce a false alert?", answer: "Yes. Non-fall movement may resemble a supported pattern. Users should understand how to respond to or cancel an alert when safe and able." },
    { question: "Is MySentry integrated with Oura Ring today?", answer: "No. The Oura Ring page is explicitly Coming Soon and does not represent a live integration, launch date, model list, or current data transfer." },
    { question: "Does a detected fall guarantee emergency help?", answer: "No. Detection, delivery, contact, escalation, third-party response, arrival, and outcome are not guaranteed." },
  ],
  setupRequirements: sharedSetup,
  proofBlocks: [
    { claim: "Eligibility is specific", detail: "Model, software, plan, region, configuration, permissions, and app requirements determine support." },
    { claim: "Events may be missed", detail: "No supported phone or wearable should be represented as detecting every fall-like event." },
    { claim: "MySentry is non-medical", detail: "The service does not diagnose, predict, treat, or prevent a condition." },
  ],
  relatedLinks: [
    { text: "Fall Detection Service", href: "/features/fall-detection-app" },
    { text: "Apple Watch", href: "/integrations/apple-watch" },
    { text: "Samsung Galaxy Watch", href: "/integrations/samsung-galaxy-watch" },
    { text: "Oura Ring Coming Soon", href: "/integrations/oura-ring" },
  ],
};

const loneWorkerSafety: GuideContent = {
  seoTitle: "Lone Worker Safety Planning Guide | MySentry",
  seoDescription: "Build a practical lone-worker safety plan covering hazards, check-ins, alerts, connectivity, privacy, training, and escalation responsibilities.",
  canonical: "https://mysentry.ai/guides/lone-worker-safety",
  label: "Lone Worker Safety Guide",
  h1: "How to Build a Lone Worker Safety Plan",
  h1Sub: "Start with the work, the hazards, the people, and the response plan before choosing technology.",
  problem: "A lone worker may be out of sight, beyond normal supervision, in an unfamiliar location, or unable to reach a nearby colleague during a safety concern.",
  empathy: "A useful program must fit the actual work environment, respect employee privacy, and assign clear responsibilities without treating an app as a replacement for workplace controls or emergency procedures.",
  steps: [
        { title: "Identify Lone-Work Scenarios", description: "Document which roles work alone, where they work, when isolation occurs, and which hazards or public interactions may be relevant." },
        { title: "Define the Response Plan", description: "Assign check-in expectations, designated contacts, escalation steps, disconnected-area procedures, and responsibility for reviewing incidents." },
        { title: "Select and Test Technology", description: "Confirm device, plan, permissions, connectivity, privacy, accessibility, and training requirements before a pilot rollout." },
      ],
  primaryCta: { text: "Book a Demo", href: "/contact" },
  secondaryCta: { text: "Review Lone Worker Features", href: "/use-cases/lone-worker-safety-app" },
  directAnswer: "A lone worker safety plan is a documented process for identifying isolated work, assessing hazards, setting check-in and alert procedures, assigning response responsibilities, training workers, and reviewing incidents. MySentry is designed to supplement that plan with supported Panic Alarm, Safety Check, device-detection, alert-context, and monitoring features within the organization's approved workflow. It does not certify compliance or replace workplace controls.",
  howItWorks: [
        "List the roles, tasks, work areas, schedules, and conditions that create lone-work exposure.",
        "Assess hazards and determine which risks require elimination, engineering controls, administrative controls, training, supervision, personal protective equipment, or another measure.",
        "Define when a worker checks in, who receives an alert, what information may be shared, and what happens when connectivity is unavailable.",
        "Pilot any technology with representative workers, document feedback, and test the approved alert workflow.",
        "Review incidents, near misses, policy changes, workforce feedback, and coverage gaps at a defined interval.",
      ],
  afterAlert: [
        "Follow the organization's documented response procedure rather than improvising responsibilities during an event.",
        "Use only the location, audio, video, contact, or account context permitted for that alert and workplace policy.",
        "Call local emergency services directly whenever it is safe and appropriate.",
        "Document the incident and review whether controls, training, contacts, or procedures need to change.",
      ],
  bestFor: ["Employers with field, mobile, after-hours, remote, or isolated workers", "Safety teams reviewing check-in and escalation processes", "Organizations planning a consent-based technology pilot"],
  notIdealFor: ["Replacing required controls, supervision, training, or emergency procedures", "Covert employee tracking", "Assuming one workflow fits every role, site, region, or collective agreement"],
  keyTakeaways: [
        "Technology should support a written program, not define it.",
        "Connectivity, permissions, privacy, accessibility, and human responsibility are part of the safety design.",
        "Verify applicable legal and regulatory requirements with qualified safety and legal professionals.",
      ],
  faqs: [
        { question: "What is a lone worker?", answer: "A lone worker performs work without immediate, direct support from a nearby colleague. The relevant definition and requirements may vary by role, worksite, jurisdiction, contract, and policy." },
        { question: "Does MySentry make an organization compliant?", answer: "No. MySentry does not certify compliance. Employers should review applicable safety, labor, privacy, accessibility, and industry requirements with qualified professionals." },
        { question: "Should employers track workers continuously?", answer: "A safety program should use only necessary, disclosed, and appropriately authorized data. MySentry should not be described or deployed as covert tracking." },
        { question: "What should happen when a worker misses a check-in?", answer: "The written procedure should define who reviews the missed check-in, how contact is attempted, what information may be used, and when an internal or emergency escalation is appropriate." },
        { question: "What if the work area has no connection?", answer: "Maintain a separate disconnected-area procedure. Alert delivery and shared context require an available supported network connection." },
      ],
  setupRequirements: {
        devices: "Currently supported phones and, for optional wearable features, a supported watch configuration. Confirm compatibility before rollout.",
        permissions: "Use only the location, notification, motion, background, microphone, camera, and contact permissions required by the approved workflow.",
        connectivity: "Confirm coverage across intended work areas and document a separate procedure for disconnected locations.",
        limitations: "MySentry does not certify compliance or guarantee detection, alert delivery, monitoring contact, escalation, emergency-service response, or arrival.",
      },
  proofBlocks: [
        { claim: "Hazard-led planning", detail: "Start with the role, task, environment, and controls rather than choosing a tool before understanding the work." },
        { claim: "Defined responsibilities", detail: "Name the people responsible for check-ins, alert review, escalation, documentation, and program improvement." },
        { claim: "Tested procedures", detail: "Pilot the workflow, include disconnected-area scenarios, and document what workers and supervisors should expect." },
      ],
  relatedLinks: [
        { text: "Lone Worker Safety Service", href: "/use-cases/lone-worker-safety-app" },
        { text: "Professional Monitoring", href: "/features/24-7-professional-monitoring" },
        { text: "Employer Safety", href: "/employers" },
        { text: "Book a Demo", href: "/contact" },
      ],
};

const seniorSafetyPlanning: GuideContent = {
  seoTitle: "Senior Safety Planning Guide for Families | MySentry",
  seoDescription: "Create a respectful senior safety plan covering home hazards, contacts, medical guidance, technology, privacy, and emergency steps.",
  canonical: "https://mysentry.ai/guides/senior-safety-planning",
  label: "Senior Safety Guide",
  h1: "Build a Senior Safety Plan That Respects Independence",
  h1Sub: "Plan with the older adult, not around them.",
  problem: "Changes in mobility, balance, vision, hearing, medication, memory, or living arrangements affect how an older adult prepares for everyday risks.",
  empathy: "Families want to help without taking away control. A practical plan starts with consent, the person's routines and preferences, and guidance from qualified medical and safety professionals.",
  steps: [
        { title: "Ask and Listen", description: "Discuss the older adult's goals, routines, concerns, preferred contacts, privacy expectations, and the support they want." },
        { title: "Review the Environment", description: "Walk through lighting, stairs, bathrooms, flooring, footwear, entrances, phones, and other practical home conditions with appropriate professionals." },
        { title: "Write the Plan", description: "Document contacts, medications with a clinician or pharmacist, emergency information, check-in expectations, technology requirements, and a backup process." },
      ],
  primaryCta: { text: "Compare Plans", href: "/pricing" },
  secondaryCta: { text: "Review Senior Safety", href: "/seniors" },
  directAnswer: "A senior safety plan is a written, consent-based plan for reducing avoidable hazards, organizing contacts and medical information, preparing emergency steps, and choosing appropriate support. MySentry supports that plan as one connected safety service, linking supported-device fall checks, a user-activated Panic Alarm, Safety Checks, supported wellness context, trusted contacts, and professional review. It is not a medical device or a substitute for clinical care.",
  howItWorks: [
        "Discuss independence goals, routines, communication preferences, and who should participate in the plan.",
        "Review the home and daily activities for hazards that may require a repair, adaptation, training, or professional assessment.",
        "Organize medical and medication information with qualified clinicians or pharmacists rather than relying on an app to diagnose or manage care.",
        "Choose contacts, emergency steps, check-in expectations, and a method for updating the plan.",
        "If technology is included, confirm that the older adult is willing and able to use the supported device and manage its required permissions, charging routine, and connection.",
      ],
  afterAlert: [
        "The older adult may cancel or close a supported alert if safe and able to respond.",
        "Configured contacts may receive the supported notification and permitted alert context available for that workflow.",
        "When professional review is enabled for the configured alert workflow, agents review permitted alert context, attempt contact, and coordinate next steps with trusted contacts or emergency services. Escalation to 911 follows verification and the applicable response process; dispatch and arrival are not guaranteed.",
        "Call local emergency services directly whenever it is safe and appropriate. Delivery, contact, response, and arrival are not guaranteed.",
      ],
  bestFor: ["Older adults who want to participate in their own safety planning", "Families coordinating consent-based support", "Caregivers documenting contacts, routines, and backup steps"],
  notIdealFor: ["Replacing clinical assessment, in-home care, supervision, or prescribed equipment", "Continuous family access to private wellness data", "Use without the older adult's participation and appropriate consent"],
  keyTakeaways: [
        "Independence, dignity, privacy, and consent belong in the safety plan.",
        "Technology works best when the device, connection, permissions, charging routine, and backup plan are realistic.",
        "MySentry does not diagnose, predict, treat, or prevent medical conditions.",
      ],
  faqs: [
        { question: "How should I start the conversation?", answer: "Lead with the older adult's goals and preferences. Ask what support feels useful, listen to concerns, and agree on contacts and privacy boundaries together." },
        { question: "Who should review fall risk and medication questions?", answer: "Use qualified clinicians, pharmacists, occupational therapists, physical therapists, home-safety professionals, or other appropriate experts. MySentry is not a medical device." },
        { question: "Does MySentry give family members continuous access to wellness data?", answer: "MySentry does not describe continuous family access to private wellness data. Sharing follows supported features, settings, permissions, and active alert workflows." },
        { question: "Does fall detection identify every fall?", answer: "No. Detection depends on the supported device, how it is carried or worn, app state, settings, permissions, connectivity, and event conditions." },
        { question: "What should the backup plan include?", answer: "Include local emergency numbers, nearby contacts, appropriate entry information, and clinician-managed medication details. Agree on charging, watch-phone connection and permission checks, plus help without signal. Confirm the accidental-alert procedure before testing; do not assume cancellation recalls a sent alert." },
      ],
  setupRequirements: {
        devices: "A currently supported smartphone and, for optional wearable features, a supported watch-phone configuration. Confirm compatibility before enrollment.",
        permissions: "Notification, location, motion, background, microphone, camera, and contact permissions depend on the supported features enabled by the user.",
        connectivity: "Alert delivery and shared context require an available supported network connection.",
        limitations: "MySentry is not a medical device and does not replace clinical care, supervision, emergency services, or prescribed safety equipment.",
      },
  proofBlocks: [
        { claim: "Consent-based planning", detail: "The older adult participates in choosing contacts, permissions, routines, and the technology they want to use." },
        { claim: "Supported fall checks", detail: "Fall checks use a supported device to identify fall-like events and begin a safety check, subject to how it is carried or worn, app state, settings, permissions, connectivity, and event conditions. No system detects every event." },
        { claim: "Non-medical wellness context", detail: "A compatible wearable may provide supported wellness signals for informational context. MySentry does not diagnose or predict a condition." },
      ],
  relatedLinks: [
        { text: "Safety for Seniors", href: "/seniors" },
        { text: "Fall Detection", href: "/features/fall-detection-app" },
        { text: "Senior Safety Service", href: "/use-cases/medical-alert-app-for-seniors" },
        { text: "Compare Plans", href: "/pricing" },
      ],
};

export const GUIDE_CONTENT: Record<string, GuideContent> = {
  "/guides/lone-worker-safety": loneWorkerSafety,
  "/guides/senior-safety-planning": seniorSafetyPlanning,
  "/guides/aging-in-place-checklist": agingInPlace,
  "/guides/family-safety-without-constant-tracking": familyPrivacy,
  "/guides/night-shift-nurse-safety-checklist": nightShiftNurse,
  "/guides/wearable-fall-detection-limitations": wearableLimits,
};

const paragraph = (text: string, className?: string): string =>
  `<p${className ? ` class="${escapeHtml(className)}"` : ""}>${escapeHtml(text)}</p>`;
const list = (items: string[], ordered = false): string => {
  const tag = ordered ? "ol" : "ul";
  return `<${tag}>${items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</${tag}>`;
};
const links = (items: { text: string; href: string }[]): string =>
  `<nav class="gps-related-links" aria-label="Related guides and services">${items.map(item => `<p><a class="gps-link" href="${escapeHtml(item.href)}">${escapeHtml(item.text)}</a></p>`).join("")}</nav>`;

const wellnessScreen = "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp";
const meetSafeScreen = "/approved-plan-assets/meetsafe-schedule.webp";

function guidePage(path: string, content: GuideContent): ApprovedPage {
  const originalActions = [content.primaryCta, ...(content.secondaryCta ? [content.secondaryCta] : [])];
  const heroImage = content.heroImage || (path === "/guides/lone-worker-safety" ? meetSafeScreen : wellnessScreen);
  const setup = content.setupRequirements;
  return {
    path,
    eyebrow: content.label,
    headline: content.h1,
    intro: content.h1Sub || content.heroDescription || content.directAnswer,
    heroImage,
    heroAlt: content.heroImage ? content.h1 : path === "/guides/lone-worker-safety" ? "Existing MySentry MeetSafe scheduling screen" : "Existing MySentry wellness monitoring interface",
    heroKind: content.heroImage ? "photo" : "screen",
    heroNote: `${content.heroDescription && content.h1Sub ? `${escapeHtml(content.heroDescription)}<br>` : ""}${originalActions.map(item => `<a class="gps-link" href="${escapeHtml(item.href)}">${escapeHtml(item.text)}</a>`).join(" · ")}`,
    cta: TRIAL_CTA,
    sections: [
      {
        id: "guide-plan",
        heading: content.label,
        body: paragraph(content.problem) + paragraph(content.empathy, "gps-empathy") + steps(content.steps.map(item => ({ title: item.title, text: item.description }))),
        cta: true,
      },
      { id: "guide-quick-answer", heading: "Quick Answer", tone: "soft", body: paragraph(content.directAnswer) },
      {
        id: "guide-verified-facts",
        heading: "How MySentry Works: Verified Facts",
        body: `<div class="gps-setup">${content.proofBlocks.map(item => `<article><h3>${escapeHtml(item.claim)}</h3>${paragraph(item.detail)}</article>`).join("")}</div>`,
      },
      { id: "guide-how-it-works", heading: "How It Works", body: list(content.howItWorks) },
      { id: "guide-after-alert", heading: "What Happens After an Alert", tone: "soft", body: list(content.afterAlert, true) },
      {
        id: "guide-requirements",
        heading: "Setup and Requirements",
        body: `<div class="gps-setup">${[
          ["Device Compatibility", setup.devices],
          ["Permissions Needed", setup.permissions],
          ["Connectivity", setup.connectivity],
          ["Limitations", setup.limitations],
        ].map(([heading, text]) => `<article><h3>${escapeHtml(heading)}</h3>${paragraph(text)}</article>`).join("")}</div>`,
      },
      { id: "guide-best-for", heading: "Best For", tone: "soft", body: list(content.bestFor) },
      { id: "guide-not-ideal-for", heading: "Not Ideal For", body: list(content.notIdealFor) },
      { id: "guide-takeaways", heading: "Key Takeaways", tone: "soft", body: list(content.keyTakeaways) },
      { id: "guide-faq", heading: "Frequently Asked Questions", body: faqs(content.faqs) },
      {
        id: "guide-close",
        heading: "Explore More",
        body: links(content.relatedLinks) + action(TRIAL_CTA) + agingChecklistCaptureHtml(`guide-${path.split("/").pop()}-checklist`, path, content.h1),
      },
    ],
  };
}

/** Full readable guide bodies. The React guide component uses this exact map. */
export const GUIDE_PAGE_HTML: Record<string, string> = Object.fromEntries(
  Object.entries(GUIDE_CONTENT).map(([path, content]) => [path, renderApprovedPage(guidePage(path, content))]),
);

const page: ApprovedPage = {
  path: "/guides",
  eyebrow: "Safety Guides",
  headline: "Safety guides for everyday routines.",
  intro: "Plan home safety, family check-ins, lone work and the trip home with the people involved.",
  heroImage: wellnessScreen,
  heroAlt: "Existing MySentry wellness monitoring interface on a supported phone and watch",
  heroKind: "screen",
  cta: TRIAL_CTA,
  sections: [
    {
      id: "guides-stories",
      heading: "Choose the guide that fits your routine.",
      body: `<div class="gps-setup">${Object.entries(GUIDE_CONTENT).map(([path, content]) => `<article><h3><a class="gps-link" href="${escapeHtml(path)}">${escapeHtml(content.h1)}</a></h3>${paragraph(content.h1Sub || content.heroDescription || content.directAnswer)}<a class="gps-link" href="${escapeHtml(path)}">Read the guide</a></article>`).join("")}</div>`,
    },
    {
      id: "guides-plan",
      heading: agingInPlace.h1,
      tone: "soft",
      body: paragraph(agingInPlace.problem) + paragraph(agingInPlace.empathy, "gps-empathy") + steps(agingInPlace.steps.map(item => ({ title: item.title, text: item.description }))),
      cta: true,
    },
    {
      id: "guides-close",
      heading: "Explore More",
      body: links(agingInPlace.relatedLinks) + action(TRIAL_CTA) + agingChecklistCaptureHtml("guides-hub-checklist", "/guides", agingInPlace.h1),
    },
  ],
};

export default page;
