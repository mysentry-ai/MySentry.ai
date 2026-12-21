import SEOPageTemplate from "@/components/SEOPageTemplate";

interface IndustrySafetyPageProps {
  industry: string;
  canonical: string;
  seoDescription: string;
  audienceExamples: string[];
  risks: string;
  heroImage?: string;
}

export default function IndustrySafetyPage({
  industry,
  canonical,
  seoDescription,
  audienceExamples,
  risks,
  heroImage,
}: IndustrySafetyPageProps) {
  return (
    <SEOPageTemplate
      seoTitle={`${industry} Worker Safety Service | MySentry`}
      seoDescription={seoDescription}
      canonical={canonical}
      label="Industry"
      h1={`A Safety and Health Monitoring Service for ${industry} Teams`}
      h1Sub="Alerts, Safety Checks, supported-device signals, and 24/7 professional review for teams working apart."
      heroDescription={`MySentry is a workforce safety and health monitoring service that gives ${industry.toLowerCase()} teams a configured way to start alerts, share permitted context, and involve agreed contacts when a worker is alone or out of sight. Professional monitoring is included with all paid plans, subject to service availability.`}
      heroImage={heroImage}
      problem={`${risks} When a worker is alone or out of sight, it may be harder to recognize a developing problem and coordinate the next step.`}
      empathy="Workers need a clear way to request help. Connect those alerts to agreed contacts and professional review alongside your workplace training, supervision, and emergency procedures. Those workplace procedures remain primary."
      steps={[
        { title: "Review the Work Environment", description: "Identify roles, locations, connectivity gaps, escalation contacts, and existing procedures before choosing a MySentry configuration." },
        { title: "Set Up Workers and Contacts", description: "Confirm supported devices, plans, regional availability, permissions, contacts, and the alert workflows each role may use." },
        { title: "Train and Test", description: "Explain when to use a Panic Alarm or Safety Check, test approved scenarios, and maintain a separate process for disconnected or urgent situations." },
      ]}
      primaryCta={{ text: "Book a Demo", href: "/contact" }}
      secondaryCta={{ text: "Review How MySentry Works", href: "/how-it-works" }}
      directAnswer={`MySentry is a workforce safety and health monitoring service that gives ${industry.toLowerCase()} teams one configured workflow for worker alerts and Safety Checks, supported-device signals, permitted context, and agreed contacts. Agents review permitted alert context through 24/7 professional monitoring included with all paid plans, subject to service availability. Emergency escalation follows verification and the applicable response process; dispatch and arrival are not guaranteed.`}
      howItWorks={[
        "Each worker installs MySentry on a currently supported device and completes the required setup.",
        "The organization documents the intended alert, contact, and escalation workflow for each covered role.",
        "Start a Panic Alarm or Safety Check with supported controls and completed setup. A supported-device signal starts a check-in when the configured event conditions are met.",
        "When an alert reaches professional monitoring, agents review permitted context and attempt contact. Emergency escalation follows verification and the applicable response process.",
      ]}
      afterAlert={[
        "The worker may cancel or close the alert if safe and able to respond.",
        "Agents review the permitted context received through the active professional monitoring workflow.",
        "Designated organizational contacts may be notified according to the configured workflow.",
        "Any escalation to emergency services, including 911, follows verification and the applicable response process. Dispatch and arrival are not guaranteed.",
      ]}
      bestFor={audienceExamples}
      notIdealFor={[
        "Replacing required workplace controls, supervision, training, security, or emergency procedures",
        "Locations without an available supported network connection",
        "Covert employee tracking or unrestricted access to private wellness information",
      ]}
      keyTakeaways={[
        "Start with three questions: who works alone, which incidents matter, and what should happen after an alert?",
        "Confirm device, plan, permission, connectivity, and regional requirements before rollout.",
        "Connect MySentry alerts to the organization's documented contacts, escalation steps, training, and emergency procedures.",
      ]}
      faqs={[
        { question: `How does MySentry support ${industry.toLowerCase()} workers?`, answer: "On a supported, configured setup, workers use Panic Alarm and Safety Checks to start an alert plan. Supported fall or crash signals follow configured event checks. Location, audio, video or account context depends on device support, permissions and connectivity." },
        { question: "Does MySentry guarantee regulatory compliance?", answer: "No. MySentry does not certify OSHA, HIPAA, labor, privacy, school, hospitality, or other regulatory compliance. Review applicable requirements with qualified counsel and safety professionals." },
        { question: "What privacy boundaries apply to workforce use?", answer: "MySentry should not be described or deployed as covert tracking. Workforce use requires clear policy, appropriate consent, defined permissions, and review of applicable laws and agreements." },
        { question: "What happens when connectivity is unavailable?", answer: "Alert delivery and shared context require an available supported connection. Organizations should confirm coverage and maintain a separate procedure for disconnected areas." },
        { question: "When should a worker call emergency services directly?", answer: "During an immediate emergency, call 911 or local emergency services directly when safe and able, following the organization's approved procedure. MySentry supports that plan through configured alerts, permitted context, contacts and monitoring options." },
      ]}
      setupRequirements={{
        devices: "Currently supported phones and, for optional wearable features, a supported watch-phone configuration. Confirm exact compatibility before rollout.",
        permissions: "Notification, location, motion, background, microphone, camera, and contact permissions depend on the approved workflow and device support.",
        connectivity: "Alert delivery and shared context require an available supported network connection. Confirm coverage across intended work areas.",
        limitations: "Feature operation depends on supported devices, app state, permissions, connectivity, plan, region, and service availability. Employers remain responsible for applicable safety, privacy, labor, and emergency procedures.",
      }}
      proofBlocks={[
        { claim: "User-activated safety controls", detail: "Start a Panic Alarm through supported phone, watch or configured voice controls, with the required device setup, permissions and connectivity." },
        { claim: "Permission-based alert context", detail: "Available location, audio, video, contact, or account context depends on feature support and enabled permissions." },
        { claim: "Configurable organizational workflow", detail: "Agree designated contacts and internal response procedures around configured MySentry alerts. The service does not guarantee compliance." },
      ]}
      relatedLinks={[
        { text: "Lone Worker Safety Service", href: "/use-cases/lone-worker-safety-app" },
        { text: "Panic Alarm Service", href: "/features/panic-button-app" },
        { text: "Safety Check-In Service", href: "/features/safety-check-in-app" },
        { text: "Contact MySentry", href: "/contact" },
      ]}
    />
  );
}
