import SEOPageTemplate from "@/components/SEOPageTemplate";

export default function FallDetectionApp() {
  return (
    <SEOPageTemplate
      seoTitle="Fall Detection App for Supported Smartwatches | MySentry"
      seoDescription="Learn how supported-device fall detection may begin a MySentry safety check, including watch, phone, permission, and connectivity requirements."
      canonical="https://mysentry.ai/features/fall-detection-app"
      label="Feature"
      h1="A Fall Check-In When You May Need It"
      h1Sub="A supported watch may identify a fall-like event and start a check-in, giving the wearer a chance to respond before an alert workflow continues."
      heroDescription="For an older adult living alone, a person working out solo, or a family preparing a safety plan, MySentry connects a supported watch and phone to a fall check-in. If a fall-like event is identified, the wearer may respond when able; permitted context may then follow configured contact and response steps. Setup, connectivity, and detection limits still apply."
      problem="A fall may make it difficult to reach a phone, explain what happened, or contact someone you trust."
      empathy="Prepare for a fall check-in that supports independence while giving family members a defined next step when the wearer does not confirm their status."
      steps={[
        { title: "Confirm Compatibility", description: "Verify the current supported watch, phone, software, region, permissions, and connectivity requirements." },
        { title: "Keep the Required Setup Active", description: "Wear the supported watch and maintain the app state, sensor permissions, notifications, and connection needed for the feature." },
        { title: "Respond to the Safety Check", description: "If a fall-like event is identified, confirm your status when able. The alert may continue when your status is not confirmed, following the configured workflow." },
      ]}
      primaryCta={{ text: "Review Plans and Setup", href: "/pricing" }}
      secondaryCta={{ text: "Review Supported Devices", href: "/integrations/apple-watch" }}
      directAnswer="MySentry fall detection is a supported-device safety feature. Compatible watch sensors may identify a fall-like event and begin a Safety Check Alert. If the alert continues, permitted context may be routed to trusted contacts and a professional response workflow, depending on settings, connection, and region. Detection, contact, escalation, and outcomes are not guaranteed."
      howItWorks={[
        "A supported watch evaluates available motion data while the required settings and app state are active.",
        "A possible fall may begin a Safety Check Alert on the connected devices.",
        "You may confirm that you are safe and close the alert when able.",
        "If the alert continues, permitted context may be routed according to your settings, connection, and region.",
      ]}
      afterAlert={[
        "A professional review agent may review available context for an alert.",
        "The agent may attempt contact through supported account or device channels.",
        "Trusted contacts or emergency services may be notified when appropriate.",
        "Timing, response, escalation, and arrival are not guaranteed.",
      ]}
      bestFor={["Older adults using a currently supported watch", "People who live, exercise, or work alone", "Families preparing a consent-based safety plan"]}
      notIdealFor={["Use without a supported watch and phone", "Detecting every slow, gradual, or low-impact fall", "Replacing a direct call to emergency services or medical care"]}
      keyTakeaways={[
        "Fall detection requires a currently supported watch and phone configuration.",
        "No detection system identifies every fall.",
        "A possible event begins a check-in or alert workflow rather than guaranteeing emergency dispatch.",
      ]}
      faqs={[
        { question: "Does fall detection require a smartwatch?", answer: "Yes. MySentry fall detection requires a currently supported watch and phone configuration. Confirm exact models and software before enrollment." },
        { question: "Does MySentry detect every fall?", answer: "No. Detection depends on the device, how it is worn, sensor data, app state, settings, permissions, connectivity, and the circumstances of the event." },
        { question: "What happens after a possible fall?", answer: "The app may begin a safety check. If the alert continues, permitted context may be routed to configured contacts and a supported monitoring workflow." },
        { question: "What does MySentry add after a fall-like event continues through the check-in?", answer: "MySentry may route a fall-like event that continues through the check-in through a Safety Check or Panic Alarm workflow, to configured contacts, and to professional review, using permitted incident context." },
      ]}
      setupRequirements={{
        devices: "A currently supported watch, phone, and software version. Confirm exact eligibility before relying on the feature.",
        permissions: "Required motion, fitness, notification, location, background, audio, or video permissions depend on the configured workflow.",
        connectivity: "Alert delivery and shared context require an available supported device and network connection.",
        limitations: "Slow, gradual, or otherwise atypical falls may not be detected. Detection, contact, escalation, response, and arrival are not guaranteed.",
      }}
      proofBlocks={[
        { claim: "Safety check before next steps", detail: "A possible fall may begin a user-facing check-in before a supported alert workflow continues." },
        { claim: "Supported-device requirement", detail: "MySentry presents fall detection only for supported watch and phone configurations." },
      ]}
      relatedLinks={[
        { text: "Wearable Fall Detection Limitations", href: "/guides/wearable-fall-detection-limitations" },
        { text: "Apple Watch Integration", href: "/integrations/apple-watch" },
        { text: "Samsung Galaxy Watch Integration", href: "/integrations/samsung-galaxy-watch" },
        { text: "Professional Monitoring", href: "/features/24-7-professional-monitoring" },
        { text: "Senior Safety", href: "/seniors" },
      ]}
      heroImage="/manus-storage/watch-fall-detection_d7e1fea3.png"
      heroImageAlt="MySentry smartwatch screen for a supported fall-detection workflow"
      heroImagePresentation="app-screen"
    />
  );
}
