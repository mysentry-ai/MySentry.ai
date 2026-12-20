import SEOPageTemplate from "@/components/SEOPageTemplate";

export default function PanicButtonApp() {
  return (
    <SEOPageTemplate
      seoTitle="Panic Alarm App for Personal Safety | MySentry"
      seoDescription="Learn how the MySentry Panic Alarm lets a person start a safety alert from a supported phone, watch, or configured voice control."
      canonical="https://mysentry.ai/features/panic-button-app"
      label="Feature"
      h1="Start a Personal Safety Alert When You Need It"
      h1Sub="When a situation feels unsafe, start the Panic Alarm from a supported phone, watch, or configured voice control."
      heroDescription="The MySentry Panic Alarm gives a person a direct way to signal for support. A user-activated alert may share permitted location, audio, video, and account context with trusted contacts and the professional monitoring workflow."
      problem="In an unsafe or uncertain moment, there may be little time to unlock a phone, explain where you are, and contact several people."
      empathy="Setting up an alert path ahead of time gives you a prepared way to signal that you want support, without promising a specific outcome."
      steps={[
        { title: "Set Up Your Alert Path", description: "Confirm the supported phone, watch, or voice control, plus the settings, permissions, region, and service details for your account." },
        { title: "Start the Panic Alarm", description: "When you need support, use the available in-app, watch, or configured voice control to begin the alert workflow." },
        { title: "Route the Alert Context", description: "Trusted contacts and the professional monitoring workflow may receive the alert context supported by your device, settings, permissions, and connection." },
      ]}
      primaryCta={{ text: "Review Plans and Eligibility", href: "/pricing" }}
      secondaryCta={{ text: "Review How MySentry Works", href: "/how-it-works" }}
      directAnswer="A panic alarm app lets a person start a safety alert from a supported device. In MySentry, a user-activated Panic Alarm may route permitted context to the professional monitoring workflow and up to 5 trusted contacts. Available controls, delivery, contact, escalation, and outcomes depend on device, permissions, app state, connectivity, region, service configuration, and third parties."
      howItWorks={[
        "Set up the supported Panic Alarm controls and permissions you want to use before an unsafe moment.",
        "When you need support, use the available phone, watch, or configured voice control to start an alert.",
        "MySentry attempts to route the alert and available permitted context through the configured workflow.",
        "A monitoring agent may review the available context, attempt contact, and coordinate with trusted contacts or emergency services when appropriate.",
      ]}
      afterAlert={[
        "If you are safe, cancel or close the alert when the available controls let you do so.",
        "Configured contacts may receive the alert information allowed by your settings and connection.",
        "A monitoring agent may attempt contact through supported channels when that service is available for the configured workflow.",
        "Call 911 or local emergency services directly whenever it is safe to do so. Response and arrival are not guaranteed.",
      ]}
      bestFor={["People who commute, exercise, travel, or work alone", "Families preparing a trusted contact workflow", "Users who want more than one supported way to start an alert"]}
      notIdealFor={["Replacing a direct call to emergency services", "Use without a supported device, required permissions, or connectivity", "Covert tracking or recording without appropriate knowledge or consent"]}
      keyTakeaways={[
        "The Panic Alarm is user-activated.",
        "Available phone, watch, and voice controls depend on the supported configuration.",
        "Shared context follows feature support and the permissions you enable.",
      ]}
      faqs={[
        { question: "How do I activate the Panic Alarm?", answer: "Available controls may include the MySentry app, a supported watch, or a configured voice command. Exact options depend on device, software, plan, settings, permissions, and region." },
        { question: "Does the Panic Alarm guarantee emergency dispatch?", answer: "No. A monitoring agent may coordinate with trusted contacts or emergency services when appropriate, but contact, escalation, response, and arrival are not guaranteed." },
        { question: "What information may be shared?", answer: "Depending on the supported workflow and your permissions, available alert type, location, audio, video, contact, or account context may be shared." },
        { question: "When should I call 911 directly?", answer: "If it is safe to call 911 or local emergency services during an immediate emergency, do so. MySentry adds supported panic triggers, permitted context, configured contacts, and a professional monitoring workflow when that service is available." },
      ]}
      setupRequirements={{
        devices: "A currently supported smartphone. Watch and voice controls require additional supported devices, software, and setup.",
        permissions: "Notification, location, microphone, camera, background, and contact permissions depend on the controls and context you choose to enable.",
        connectivity: "Alert delivery and live context require an available supported network connection.",
        limitations: "MySentry does not guarantee alert delivery, monitoring contact, escalation, emergency-service response, or arrival. It is a supplemental tool, not a replacement for calling emergency services.",
      }}
      proofBlocks={[
        { claim: "Multiple supported activation options", detail: "Accounts that meet the service requirements may offer app, watch, or configured voice controls depending on the current supported setup." },
        { claim: "Permission-based context", detail: "Location, audio, video, and contact context follows feature support and the permissions you enable." },
      ]}
      relatedLinks={[
        { text: "Professional Monitoring", href: "/features/24-7-professional-monitoring" },
        { text: "Emergency Contacts", href: "/features/emergency-contacts" },
        { text: "Safety Check-In App", href: "/features/safety-check-in-app" },
        { text: "Compare Plans", href: "/pricing" },
      ]}
      heroImage="/manus-storage/panic-user-iphone_e6412ed5.png"
      heroImageAlt="MySentry app screen with a Panic Alarm control and trusted contact options"
      heroImagePresentation="app-screen"
    />
  );
}
