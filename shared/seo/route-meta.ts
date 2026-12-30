/**
 * Centralized route-meta config  -  single source of truth for all static routes.
 *
 * Rules:
 *  - title: 50-60 chars; do NOT include "| MySentry" suffix (appended once in resolveMeta)
 *  - description: 150-160 chars, unique per route
 *  - ogType: "website" (default) or "article" (blog posts only)
 *  - ogImage: absolute URL; omit to use the default homepage og:image
 *
 * This file is imported by BOTH the Express SSR middleware (server-side) and
 * client/src/components/SEO.tsx (client-side). Keep it free of any server-only
 * or client-only imports  -  pure data + types only.
 */

export type RouteMeta = {
  title: string;
  description: string;
  ogType?: "website" | "article";
  ogImage?: string;
};

export const DEFAULT_OG_IMAGE = "https://mysentry.ai/images/og-default.jpg";

export const SITE_NAME = "MySentry";

export const ROUTE_META: Record<string, RouteMeta> = {
  "/safety-for/aging-parents": {
    title: "Who helps Mom or Dad when you are at work?",
    description: "Build a safety plan together with supported fall checks, Panic, chosen contacts, paid-plan professional monitoring and Family GPS on the Family Plan.",
  },
  "/safety-for/phone-and-watch-owners": {
    title: "What happens after your watch detects a fall?",
    description: "Keep native SOS. MySentry adds a connected response plan for supported phone and watch alerts, chosen contacts and paid-plan professional monitoring.",
  },
  // ─── Core pages ───────────────────────────────────────────────────────────
  "/": {
    title: "Never Face an Emergency Alone | MySentry",
    description:
      "Critical health readings, Panic Alarm, supported fall and crash alerts, and Family GPS. 24/7 professional monitoring included in all paid plans. Start a 7-day free trial.",
  },
  "/download": {
    title: "Download MySentry for iPhone, iPad, Android and Ring",
    description:
      "Download MySentry for personal safety alerts and family connectivity. Choose the Apple App Store, Google Play, or the MySentry listing in Ring Appstore.",
  },
  "/about-us": {
    title: "About MySentry | Our Mission & Story",
    description:
      "Learn how MySentry brings personal safety alerts, health awareness, family connectivity, and setup-aware support together for individuals, families, and workforces.",
  },
  "/how-it-works": {
    title: "How MySentry Works | Health, Alerts and People",
    description: "Start with supported health readings, then Panic Alarm, fall and crash alerts and Family GPS. See safety checks, trusted contacts and professional incident review.",
  },
  "/pricing": {
    title: "MySentry Pricing | Monthly: 33% off until December 31",
    description:
      "Individual $10/month (regular $15/month) or $120/year (regular $144/year). Family $20/month (regular $30/month) or $240/year (regular $288/year). Monthly: 33% off until December 31. 24/7 monitoring included in all paid plans.",
  },
  "/pricing-legacy": {
    title: "Legacy Pricing | Review Current MySentry Plans",
    description:
      "This legacy pricing route is not current. Review the active pricing page for current plan, eligibility, billing, and service limitation information.",
  },
  "/contact": {
    title: "Contact MySentry | Support & Sales",
    description:
      "Contact MySentry with questions about plans, account access, supported features, or eligibility. Get practical information before choosing a personal safety and health-awareness service.",
  },
  "/team": {
    title: "Our Team | Leadership & Advisory Board",
    description:
      "Meet the people building MySentry, a connected safety service for personal alerts, health awareness, and family support.",
  },
  "/partner": {
    title: "Become a MySentry Dealer | Partner Program",
    description:
      "Join MySentry's dealer network. Offer personal safety, health monitoring, and emergency response to your clients. Competitive margins and full support.",
  },
  "/partners": {
    title: "Partner Opportunities | MySentry",
    description:
      "Explore MySentry partnership paths for defined audiences, supported safety workflows, privacy and response boundaries, and a documented review before launch.",
  },
  "/privacy": {
    title: "Privacy Policy | MySentry",
    description:
      "Read how MySentry describes collection, use, disclosure, retention, security, and choices for account, location, alert, and supported wellness information.",
  },
  "/account-deletion": {
    title: "Delete Your MySentry Account",
    description:
      "Learn how to request deletion of a MySentry account, what information to include, how identity verification may work, and which records may be retained.",
  },
  "/terms": {
    title: "Terms & Conditions | MySentry",
    description:
      "Read the Terms and Conditions for using MySentry services, including the mobile app, website, and 24/7 monitoring platform.",
  },
  "/sms-consent": {
    title: "SMS Communication Consent",
    description:
      "Review MySentry's optional consent for requested one-to-one customer care SMS, including message types, STOP instructions, HELP, and legal links.",
  },

  // ─── Audience pages ───────────────────────────────────────────────────────
  "/employers": {
    title: "Who follows up when your lone worker misses a check-in?",
    description: "Add scheduled checks and supported alerts to your lone-worker safety plan, with chosen contacts and professional monitoring included in all paid plans.",
  },
  "/families": {
    title: "Who Has Backup for Everyone? | MySentry Family Safety",
    description: "Health awareness, supported alerts and Family GPS for you plus up to 5 loved ones, 6 people total. Family $20/month (regular $30/month) or $240/year (regular $288/year). Monthly: 33% off until December 31. 7-day free trial.",
  },
  "/females": {
    title: "Out on Your Own. Not Without Backup. | MySentry",
    description:
      "Put supported health readings first, then Panic Alarm, supported fall and crash alerts and family connection. Monitoring included in all paid plans. 7-day free trial.",
  },
  "/seniors": {
    title: "Mom Lives Alone. Help Should Not Wait | MySentry",
    description: "Support independent living with critical health readings, Panic Alarm, supported fall alerts and trusted contacts. Monitoring included in all paid plans. 7-day free trial.",
  },

  // ─── Nurses pages ─────────────────────────────────────────────────────────
  "/nurses": {
    title: "Who Protects the Nurse? | MySentry x Power Up Nursing",
    description: "You protect everyone else. Put your own supported health readings and safety plan first, with trusted contacts and monitoring included in all paid plans. 7-day free trial.",
  },
  "/nurses/er-trauma": {
    title: "ER and Trauma Nurse Safety Service and Duress Planning",
    description:
      "Connect personal alerts and chosen contacts through MySentry alongside facility procedures. Review device setup, monitoring options and service requirements.",
  },
  "/nurses/home-health": {
    title: "Home Health Nurse Safety Service and Solo Visit Planning",
    description:
      "Explore user-activated alerts, Safety Checks, trusted contacts, setup needs, and limitations for home health nurses working in private homes.",
  },
  "/nurses/night-shift": {
    title: "Night Shift Nurse Safety Service and Check-In Planning",
    description:
      "Prepare for late shifts, parking and commutes with MySentry Safety Checks, configured alerts and chosen contacts. Review setup and service requirements.",
  },
  "/nurses/travel-nurses": {
    title: "Travel Nurse Safety Service for New Assignments",
    description:
      "Plan personal alerts and trusted contacts for new assignments, housing and commutes through MySentry. Review supported devices, setup and service requirements.",
  },

  // ─── Blog ─────────────────────────────────────────────────────────────────
  "/blogs": {
    title: "MySentry Blog | Safety & Emergency Preparedness",
    description:
      "Read practical MySentry guidance on personal safety, fall prevention, family protection, and emergency preparedness in the Safety & Health Hub.",
  },

  // ─── Features ─────────────────────────────────────────────────────────────
  "/features": {
    title: "Safety & Monitoring Features | MySentry",
    description:
      "Review current MySentry personal safety and wellness features, including device, plan, permission, connectivity, privacy, and monitoring requirements.",
  },
  "/features/panic-button-app": {
    title: "Panic Alarm by Voice, Watch Tap or Phone",
    description:
      "See how a configured MySentry Panic Alarm connects permitted alert context, chosen contacts and activated monitoring on supported devices. Review setup needs.",
  },
  "/features/fall-detection-app": {
    title: "Fall Detection | Supported Alerts and Monitoring",
    description:
      "Learn how MySentry works with supported smartwatch fall signals, user prompts, professional monitoring, and selected emergency contacts.",
  },
  "/features/crash-detection": {
    title: "Crash Detection | Supported Alerts and Monitoring",
    description:
      "Learn how MySentry uses supported-device crash signals, a user response window, location context, and professional monitoring during a possible crash event.",
  },
  "/features/24-7-professional-monitoring": {
    title: "24/7 Professional Monitoring & Emergency Response",
    description:
      "With monitoring active on a supported MySentry setup, agents may review alerts and attempt contact. Escalation follows verification and the response process.",
  },
  "/features/emergency-contacts": {
    title: "Emergency Contact Alerts",
    description:
      "Learn how selected contacts may receive supported alert notifications and permitted context, with setup requirements, privacy controls, and delivery limitations.",
  },
  "/features/live-video-response": {
    title: "Video Context During Supported Alerts",
    description:
      "With supported devices and video access enabled, permitted phone video adds context to MySentry alerts. Review privacy, connection and monitoring requirements.",
  },
  "/features/health-monitoring": {
    title: "Critical Health Readings & Alerts",
    description:
      "Review supported wearable wellness signals, informational alert context, device compatibility, permissions, and non-medical limitations.",
  },
  "/features/meetsafe-check-ins": {
    title: "MeetSafe Check-Ins | Automated Safety Check-Ins",
    description:
      "Set a MeetSafe check-in before a solo activity. An unresolved check-in follows your configured MySentry alert plan with the contacts and permissions you choose.",
  },
  "/features/safety-check-in-app": {
    title: "Safety Check-In Service | Scheduled Check-Ins for Lone Workers",
    description:
      "Set timed Safety Checks before working or traveling alone. An unresolved response follows your configured MySentry alert plan. Review setup and connection needs.",
  },
  // Semrush-flagged duplicate  -  needs unique entry
  "/features/health-monitoring-app-with-alerts": {
    title: "Critical Health Readings & Alerts | Wellness and Safety",
    description:
      "Explore supported smartwatch wellness metrics and personalized safety alerts, with platform, permission, connectivity, and non-medical limitations explained.",
  },

  // ─── Use Cases ────────────────────────────────────────────────────────────
  "/use-cases": {
    title: "Who Uses MySentry | Safety Service Use Cases",
    description:
      "Explore MySentry use cases for individuals, families, older adults, and work teams, with current feature, device, privacy, and service limitations.",
  },
  "/use-cases/safety-app-for-women": {
    title: "Out on Your Own. Not Without Backup. | MySentry",
    description: "Put supported health readings first, then Panic Alarm, supported fall and crash alerts and family connection. Monitoring included in all paid plans. 7-day free trial.",
  },
  "/use-cases/family-safety-app": {
    title: "Who Has Backup for Everyone? | MySentry Family Safety",
    description:
      "Health awareness, supported alerts and Family GPS for you plus up to 5 loved ones, 6 people total. Family $20/month (regular $30/month) or $240/year (regular $288/year). Monthly: 33% off until December 31. 7-day free trial.",
  },
  "/use-cases/medical-alert-app-for-seniors": {
    title: "Senior Safety Service for Older Adults and Family Caregivers",
    description:
      "Compare individual and family MySentry service plans for supported-device alerts, agreed contacts and professional monitoring. Review setup and care boundaries.",
  },
  "/use-cases/lone-worker-safety-app": {
    title: "Lone Worker Safety Service | Panic Alarm & 24/7 Monitoring",
    description:
      "Connect lone-worker Panic Alarm, Safety Checks, supported-device signals and professional monitoring through MySentry alongside workplace response procedures.",
  },
  "/use-cases/home-healthcare-worker-safety": {
    title: "Home Healthcare Worker Safety Service | Lone Worker Support",
    description:
      "Support home healthcare workers with MySentry's Panic Alarm, supported-device signals, and 24/7 professional monitoring included in all paid plans. Book a demo.",
  },
  "/use-cases/teen-driver-safety": {
    title: "Teen Driver Safety: Crash Detection for Parents",
    description:
      "Prepare a teen-driver alert plan with supported crash signals, response windows, chosen contacts and permitted location. Review monitoring and device requirements.",
  },
  "/use-cases/personal-safety-app-for-renters": {
    title: "Personal Safety Service for Renters and Apartment Living",
    description:
      "Add a portable personal-safety routine for apartment living, shared spaces, transit, and time alone without replacing home security.",
  },

  // ─── Industries ───────────────────────────────────────────────────────────
  "/industries": {
    title: "Industry Safety Solutions | MySentry",
    description:
      "Review MySentry supplemental safety workflows for home healthcare, construction, retail, hospitality, real estate, education, and security teams working alone or across changing settings.",
  },
  "/industries/home-healthcare": {
    title: "Home Healthcare Safety Service | Lone Worker Support",
    description:
      "See how home healthcare teams prepare MySentry Panic Alarms and Safety Checks, permitted alert context, agreed contacts, and response steps for solo visits. Review permissions and connectivity before use.",
  },
  "/industries/construction": {
    title: "Construction Safety Service for Workers",
    description:
      "Support construction teams with MySentry Panic Alarm, supported-device signals and 24/7 professional monitoring included in all paid plans. Book a demo.",
  },
  "/industries/retail": {
    title: "Retail Worker Safety Service | Silent Panic Alarm",
    description:
      "Review supplemental Panic Alarm, Safety Checks, monitoring, privacy, training, and response-planning considerations for retail teams.",
  },
  "/industries/hospitality": {
    title: "Hospitality Worker Safety Service | Panic Alarm & Monitoring",
    description:
      "Review supplemental Panic Alarm, Safety Checks, monitoring, privacy, training, and response-planning considerations for hospitality teams.",
  },
  "/industries/real-estate": {
    title: "Real Estate Agent Safety Service | Panic Alarm & Location",
    description:
      "Review supplemental Panic Alarm, Safety Checks, trusted contacts, monitoring, privacy, and response-planning considerations for real estate teams.",
  },
  "/industries/education": {
    title: "Education Safety Service | Staff & Campus Worker Support",
    description:
      "Review supplemental Panic Alarm, Safety Checks, monitoring, privacy, accessibility, and response-planning considerations for education teams.",
  },
  "/industries/security-guarding": {
    title: "Security Guard Safety Service | Lone Worker Monitoring & Panic Alarm",
    description:
      "Connect guard alerts, Safety Checks and supported-device signals with MySentry monitoring options alongside training, connectivity and response planning.",
  },

  // ─── Compare ──────────────────────────────────────────────────────────────
  "/compare": {
    title: "How to Compare Personal Safety Services",
    description:
      "Use an evidence-first checklist to compare device support, alert workflows, monitoring, privacy, pricing, eligibility, and service limitations.",
  },
  "/compare/apple-watch-fall-detection-vs-mysentry": {
    title: "Apple Watch Fall Detection vs MySentry",
    description:
      "Compare Apple Watch safety tools with MySentry's connected service for voice panic, wellness context, mixed-device family alerts and professional monitoring.",
  },
  "/compare/samsung-galaxy-watch-vs-mysentry": {
    title: "Samsung Galaxy Watch vs MySentry",
    description:
      "Compare Galaxy Watch safety tools with MySentry's connected service for voice panic, wellness context, mixed-device family alerts and professional monitoring.",
  },
  "/compare/noonlight-vs-mysentry": {
    title: "Noonlight and MySentry Comparison Under Review",
    description:
      "The Noonlight and MySentry comparison is temporarily held while current official product, pricing, compatibility, privacy, and policy sources are reviewed.",
  },
  "/compare/life360-vs-mysentry": {
    title: "Life360 and MySentry Comparison Under Review",
    description:
      "The Life360 and MySentry comparison is temporarily held while current official product, pricing, compatibility, privacy, and policy sources are reviewed.",
  },
  "/compare/fallcall-vs-mysentry": {
    title: "FallCall and MySentry Comparison Under Review",
    description:
      "The FallCall and MySentry comparison is temporarily held while current official product, pricing, compatibility, privacy, and policy sources are reviewed.",
  },
  "/compare/google-personal-safety-vs-mysentry": {
    title: "Google Personal Safety and MySentry Comparison Under Review",
    description:
      "The Google Personal Safety and MySentry comparison is temporarily held while current official product, compatibility, privacy, and policy sources are reviewed.",
  },
  "/compare/sosecure-adt-vs-mysentry": {
    title: "ADT SoSecure and MySentry Comparison Under Review",
    description:
      "The ADT SoSecure and MySentry comparison is temporarily held while current official product, pricing, compatibility, privacy, and policy sources are reviewed.",
  },
  "/compare/medical-alert-devices-vs-mysentry": {
    title: "Medical Alert Service Comparison Under Review",
    description:
      "This category comparison is temporarily held while equipment, monitoring, pricing, eligibility, and service limitations are reviewed against current sources.",
  },
  // Semrush-flagged duplicate  -  needs unique entry
  "/compare/mysentry-vs-citizen": {
    title: "Citizen and MySentry Comparison Under Review",
    description:
      "The Citizen and MySentry comparison is temporarily held while current official product, pricing, compatibility, privacy, and policy sources are reviewed.",
  },
  "/compare/lively-vs-mysentry": {
    title: "Lively vs MySentry | Senior Safety Comparison",
    description:
      "Compare two approaches to senior safety, including device requirements, monitoring options, fall-event support, family notifications, and current pricing.",
  },
  "/compare/medical-guardian-vs-mysentry": {
    title: "Medical Guardian vs MySentry | Safety Comparison",
    description:
      "Compare a dedicated medical alert service with MySentry's phone and smartwatch safety approach, including equipment, monitoring, and feature differences.",
  },
  "/compare/oura-ring-vs-mysentry": {
    title: "Oura Ring vs MySentry | Wellness and Safety",
    description:
      "Compare Oura's wellness-focused wearable experience with MySentry's personal safety workflows. This comparison does not imply a live Oura integration.",
  },
  "/compare/whoop-vs-mysentry": {
    title: "WHOOP vs MySentry | Fitness and Safety Comparison",
    description:
      "Compare WHOOP's fitness and recovery focus with MySentry's personal safety workflows, supported-device signals, and monitoring options.",
  },
  "/compare/traditional-medical-alerts-vs-mysentry": {
    title: "Traditional Medical Alert Services Comparison Review",
    description:
      "Use a structured checklist to compare equipment, monitoring, eligibility, pricing, privacy, and limitations. Product-specific claims remain under evidence review.",
  },
  "/compare/fitness-wearables-vs-mysentry": {
    title: "Fitness Wearables and MySentry Comparison Review",
    description:
      "Use a structured checklist to compare wellness wearables with personal safety services. Product-specific claims remain under evidence review.",
  },

  // ─── Solutions ────────────────────────────────────────────────────────────
  "/solutions/home-healthcare": {
    title: "Lone Worker Safety for Home Healthcare",
    description:
      "MySentry provides a comprehensive lone worker safety solution for home healthcare agencies and their staff, featuring fall detection, a panic alarm, and GPS tracking.",
  },
  "/solutions/real-estate": {
    title: "MySentry for Real Estate | Safety Solutions for Agents",
    description:
      "Protect your agents with MySentry's discreet panic alarm and safety check-in features. Designed for the unique risks of the real estate industry.",
  },
  "/solutions/delivery-drivers": {
    title: "Delivery Driver Safety Service for Teams",
    description:
      "Connect delivery-driver alerts, supported crash signals and Safety Checks through MySentry. Review monitoring, permissions and connectivity before rollout.",
  },
  "/solutions/utility-workers": {
    title: "Personal Safety Service for Utility and Field Workers",
    description:
      "Explore a supplemental personal-safety layer for changing worksites and field travel within employer training, supervision, and emergency procedures.",
  },
  "/solutions/construction": {
    title: "Construction Safety Solution | Fall Detection for Job Sites",
    description:
      "MySentry's construction safety solution provides fall detection, panic alarms, and 24/7 monitoring for job sites. Protect your crew and comply with safety regulations.",
  },
  "/solutions/retail-workers": {
    title: "Silent Panic Alarm for Retail Workers",
    description:
      "MySentry offers a discreet silent panic alarm for retail workers facing workplace violence. Protect your employees with live video response and GPS tracking.",
  },

  // ─── Safety For ───────────────────────────────────────────────────────────
  "/safety-for/women-living-alone": {
    title: "Safety for Women Living Alone | Panic Alarm & 24/7 Monitoring",
    description:
      "Connect personal alerts, agreed contacts and professional monitoring with MySentry. Prepare for independent routines with supported devices and a backup plan.",
  },
  "/safety-for/seniors-aging-in-place": {
    title: "Aging in Place Safety: Keep Seniors Safe at Home",
    description:
      "Help seniors live independently with fall detection, health monitoring, and 24/7 response. Keep loved ones safe at home. Review plan eligibility.",
  },
  "/safety-for/solo-travelers": {
    title: "Solo Travel Safety Service and Check-Ins",
    description:
      "Prepare MySentry Panic Alarm, Safety Checks, trusted contacts, monitoring, and an offline backup plan before traveling alone.",
  },
  "/safety-for/people-living-alone": {
    title: "Personal Safety Service for People Living Alone",
    description:
      "Keep independent routines with an agreed safety plan. MySentry connects configured alerts, chosen contacts and monitoring options. Review setup requirements.",
  },

  // ─── Case Studies ─────────────────────────────────────────────────────────
  "/case-studies/home-healthcare": {
    title: "Home Healthcare Case Study Evidence Review",
    description:
      "The MySentry home healthcare case study is temporarily held while customer outcomes and supporting evidence are reviewed.",
  },
  "/case-studies/real-estate": {
    title: "Real Estate Case Study Evidence Review",
    description:
      "The MySentry real estate case study is temporarily held while customer outcomes and supporting evidence are reviewed.",
  },
  "/case-studies/field-services": {
    title: "Field Services Case Study Evidence Review",
    description:
      "The MySentry field services case study is temporarily held while customer outcomes and supporting evidence are reviewed.",
  },

  // ─── Resources ────────────────────────────────────────────────────────────
  "/resources/employer-one-pager": {
    title: "Employer Safety One-Pager",
    description:
      "Review MySentry as a connected workforce safety service: personal alerts, Safety Checks, supported-device signals and monitoring with clear setup requirements.",
  },

  // ─── Integrations ─────────────────────────────────────────────────────────
  "/integrations/apple-watch": {
    title: "Apple Watch and MySentry Compatibility Review",
    description:
      "Connect your supported Apple Watch setup to MySentry's safety service, chosen contacts, wellness context and monitoring options. Review device and plan requirements.",
  },
  "/integrations/samsung-galaxy-watch": {
    title: "Samsung Galaxy Watch and MySentry Compatibility Review",
    description:
      "Connect your supported Galaxy Watch setup to MySentry's safety service, chosen contacts, wellness context and monitoring options. Review device and plan requirements.",
  },
  "/integrations/oura-ring": {
    title: "Oura Ring and MySentry Coming Soon",
    description:
      "Explore MySentry's future vision for permission-based Oura Ring wellness context and personal safety. The integration is not currently available.",
    ogImage:
      "/images/cdn/hero-oura-ring-integration-gVAVE7WXQAwHMQbbzBA9nB.webp",
  },

  // ─── Additional public routes ─────────────────────────────────────────────
  "/personal-safety-app": {
    title: "Personal Safety Service With Monitoring",
    description:
      "MySentry connects personal alerts, supported-device signals, chosen contacts and professional monitoring in one service. Review setup and response boundaries.",
  },
  "/who-we-protect/women": {
    title: "Personal Safety Support for Women | MySentry",
    description:
      "Explore consent-based location sharing, discreet panic alerts, safety check-ins, emergency contacts, and professional monitoring options for women.",
  },
  "/who-we-protect/seniors": {
    title: "Safety Support for Older Adults | MySentry",
    description:
      "Explore supported-watch fall signals, panic alerts, selected wellness insights, emergency contacts, and professional monitoring options for older adults.",
  },
  "/who-we-protect/students": {
    title: "Student Safety Service | Check-Ins and Panic Alerts",
    description:
      "Explore safety check-ins, panic alerts, consent-based location sharing, emergency contacts, and monitoring options for college and adult students.",
  },
  "/who-we-protect/children-and-teens": {
    title: "Family Safety Support for Teens | MySentry",
    description:
      "Build a family alert plan with MySentry Panic Alarm, supported-device crash signals and consent-based location sharing. Keep age-appropriate privacy boundaries.",
  },
  "/who-we-protect/drivers": {
    title: "Driver Safety Service | Crash Signals and Alerts",
    description:
      "Learn how supported-device crash signals, user response windows, location context, emergency contacts, and professional monitoring fit into MySentry's driver workflow.",
  },
  "/who-we-protect/employers": {
    title: "Workforce Safety Service for Employers | MySentry",
    description:
      "Explore panic alerts, check-ins, supported-device fall signals, and professional monitoring options for organizations with lone and mobile workers.",
  },
  "/features/automated-call": {
    title: "Automated Call | Discreet Exit Support",
    description:
      "Schedule MySentry Automated Call for a discreet reason to step away from an uncomfortable situation. It supports your exit plan and is not an emergency call.",
  },
  "/features/family-gps": {
    title: "Family GPS | Family Locations and Place Alerts | MySentry",
    description: "Keep available family locations and detected arrivals and departures in view. Learn Family Admin zone setup, child sharing and phone permissions on the Family Plan.",
  },
  "/features/family-connectivity": {
    title: "Family Connectivity | Consent-Based Location Sharing",
    description:
      "Bring agreed check-ins, time-bounded location sharing and safety alerts into one family service with MySentry. Set consent and privacy boundaries together.",
  },
  "/features/secure-route": {
    title: "Secure Route | Feature Status",
    description:
      "Secure Route availability is being reviewed. This page does not represent the feature as generally available until platform and plan support are confirmed.",
  },
  "/ring": {
    title: "MySentry for Ring Users | Personal and Home Safety",
    description:
      "Connect personal safety and supported Ring camera context through MySentry. Review account, camera, subscription, consent and regional requirements.",
  },
  "/integrations/ring": {
    title: "Ring Protects Your Home. Who Protects Your Family? | MySentry",
    description: "Health awareness and personal alerts beyond the front door. Monitoring included in all paid plans. Separate Ring offer: $4.99/month per device.",
  },

  // ─── Guides ───────────────────────────────────────────────────────────────
  "/guides": {
    title: "Safety Guides for Home, Family, Lone Work and Commutes",
    description:
      "Plan home safety, family check-ins, lone work and the trip home with the people involved. Explore MySentry guides for everyday routines and supported tools.",
  },
  "/guides/lone-worker-safety": {
    title: "Lone Worker Safety Planning Guide",
    description:
      "Build a practical lone-worker safety plan covering hazards, check-ins, alerts, connectivity, privacy, training, and escalation responsibilities.",
  },
  "/guides/professional-monitoring": {
    title: "Professional Monitoring vs. App-Only Safety | Guide",
    description:
      "Professional monitoring provides 24/7 help. MySentry agents verify emergencies with live video and contact emergency services when appropriate fast, unlike app-only alerts. Get peace of mind today.",
  },
  "/guides/senior-safety-planning": {
    title: "Senior Safety Planning Guide for Families",
    description:
      "Create a respectful senior safety plan covering home hazards, contacts, medical guidance, technology, privacy, and emergency steps.",
  },
  "/guides/aging-in-place-checklist": {
    title: "Aging in Place Safety Checklist for Older Adults and Families",
    description:
      "Use a respectful room-by-room checklist to plan home safety, communication, support, technology, privacy, and emergency contacts together.",
  },
  "/guides/family-safety-without-constant-tracking": {
    title: "Family Safety Without Constant Tracking",
    description:
      "Build consent-based family safety routines with agreed check-ins, trusted contacts, situational sharing, and clear privacy boundaries.",
  },
  "/guides/night-shift-nurse-safety-checklist": {
    title: "Night Shift Nurse Safety Checklist for Parking and Commutes",
    description:
      "Plan transitions before and after a nursing shift with workplace procedures, parking, communication, and fatigue-aware commute decisions.",
  },
  "/guides/wearable-fall-detection-limitations": {
    title: "Wearable Fall Detection: Capabilities and Limitations",
    description:
      "Understand supported-device fall signals, missed-event limits and the settings, permissions, wearing conditions and connections needed for an alert plan.",
  },
};
