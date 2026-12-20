import SEOPageTemplate from "@/components/SEOPageTemplate";

export default function AppleWatchIntegrationPage() {
  return (
    <SEOPageTemplate
      seoTitle="Connect Apple Watch to MySentry Safety Monitoring | MySentry"
      seoDescription="Connect a supported Apple Watch to MySentry for voice panic, wellness analysis, family alerts, live context, 24/7 monitoring, and verified escalation."
      canonical="https://mysentry.ai/integrations/apple-watch"
      label="Apple Watch Integration"
      h1="Connect Your Apple Watch to Your Family's Response Plan"
      h1Sub="Keep Apple's Fall Detection and Emergency SOS. Add configured voice panic, family alerts, wellness context, and supplemental professional review."
      problem="Apple Watch supports some hard-fall detection and emergency calls when Apple's setup and connectivity requirements are met. MySentry gives the wearer additional configured ways to ask for help and gives family members on supported iOS or Android phones one place to follow the alert and its permitted context."
      empathy="When an alert starts, the people around you need the same context and a clear next step. MySentry connects supported Apple events and your configured triggers to family alerts and professional review in one response workflow. What happens depends on the event, permissions, connectivity, account setup, region, and service availability."
      steps={[
        { title: "Keep Apple Safety Features On", description: "Follow Apple's current instructions for Fall Detection, Emergency SOS, Medical ID, emergency contacts, and connectivity." },
        { title: "Connect MySentry", description: "Install MySentry on the supported iPhone and Apple Watch, then enable the safety and wellness features you want to use." },
        { title: "Add Family and Review", description: "Choose responders on supported iOS or Android phones, enable required permissions, and ask for an approved non-emergency test procedure." },
      ]}
      primaryCta={{ text: "Review Plans and Setup", href: "/pricing#pricing-plans" }}
      secondaryCta={{ text: "Compare Apple Watch and MySentry", href: "/compare/apple-watch-fall-detection-vs-mysentry" }}
      directAnswer="Apple Watch supplies native Fall Detection and Emergency SOS. MySentry adds configured hands-free voice panic, supported non-medical wellness analysis, permitted live location and phone audio or video, and family alerts for supported iOS and Android phones. When professional monitoring is active, the 24/7 team reviews permitted alert context and coordinates next steps. Contacting emergency services, including 911, follows verification and the applicable response process."
      howItWorks={[
        "Apple supplies a fall outcome on a supported configuration, supported wellness readings meet the configured confirmation conditions, or the wearer starts MySentry from the watch, phone, phone shake, supported button action, or configured voice command.",
        "MySentry opens the configured Panic Alarm or Safety Check workflow and gives the wearer a chance to confirm safety or ask for help when the event supports it.",
        "With the required permissions and connections, MySentry sends the event to configured contacts. Professional review follows the account's configured service and the event's permitted context.",
        "During an online Panic Alarm, MySentry shares permitted live location, phone battery level, and phone audio or video with the required service setup, permissions, and sharing settings enabled.",
        "Contacting emergency services, including 911, follows verification and the applicable response process.",
      ]}
      afterAlert={[
        "When able, the wearer has the option to confirm safety or request help.",
        "MySentry sends supported alerts and authorized context to configured family members or responders on supported iOS or Android phones, with required permissions and connectivity.",
        "When professional monitoring is active, the 24/7 team reviews permitted event context and coordinates next steps.",
        "Contacting emergency services follows verification and the applicable response process for the situation.",
      ]}
      bestFor={[
        "Apple Watch owners who want native watch safety features connected to a wider response workflow.",
        "People who want a voice-enabled panic option when the phone or watch is out of reach.",
        "Families using a mix of iPhone and Android phones.",
        "Older adults and people living independently whose families want one configured safety response workflow.",
      ]}
      notIdealFor={[
        "Unsupported Apple Watch, iPhone, watchOS, plan, or regional configurations.",
        "Use without the required permissions, app state, device connection, or network availability.",
        "Medical diagnosis or a guarantee that every event will be detected or every alert will be delivered.",
      ]}
      keyTakeaways={[
        "Keep Apple's Fall Detection and Emergency SOS enabled because MySentry works alongside them.",
        "MySentry adds more ways to trigger help, including configured voice control when the wearer cannot reach a device.",
        "Supported wellness readings provide informational context. A concern may continue a configured alert workflow when confirmation conditions are met.",
        "One configured response workflow connects family on supported iOS or Android phones, with professional review available when active. Permissions and connectivity govern alert sharing.",
      ]}
      faqs={[
        {
          question: "Why do I need MySentry if Apple Watch already has Fall Detection and Emergency SOS?",
          answer: "Apple Watch supplies the native fall signal and direct Apple emergency actions. MySentry connects configured voice panic on supported setups, supported non-medical wellness analysis, mixed-device family alerts, permitted live location, and phone context in one service. When professional monitoring is active, the 24/7 team reviews permitted context and coordinates next steps. Escalation follows verification and the applicable response process.",
        },
        {
          question: "How do I trigger MySentry when I cannot reach my phone or watch?",
          answer: "A configured voice command triggers the MySentry Panic Alarm on a supported setup. Voice behavior depends on the supported assistant, device state, app setup, permissions, and connectivity.",
        },
        {
          question: "How do my Android family members receive MySentry alerts?",
          answer: "The wearer uses a supported Apple Watch and iPhone while configured family members or responders use MySentry on supported iOS or Android phones. Alert sharing requires the configured plan, permissions, and connectivity.",
        },
        {
          question: "How does MySentry use Apple Watch fall information?",
          answer: "Apple provides the native Fall Detection engine. On a supported configuration with the required permissions and connectivity, MySentry connects Apple's fall outcome to the configured Panic Alarm, family alerts, and professional review workflow. Professional monitoring is subject to account activation, permissions, connectivity, region, and service availability.",
        },
        {
          question: "Does professional monitoring contact 911?",
          answer: "When professional monitoring is active, a supported Panic Alarm alerts MySentry's professional monitoring team. Contacting emergency services, including 911, follows verification and the applicable response process. Actual contact and response depend on the event, permitted context, account setup, connectivity, region, and service availability. Dispatch and arrival are not guaranteed.",
        },
      ]}
      setupRequirements={{
        devices: "A currently supported Apple Watch, watchOS version, and supported iPhone. Confirm exact requirements before enrollment.",
        permissions: "Enable the watch, phone, location, notification, audio, video, wellness, and contact permissions required for the features you choose.",
        connectivity: "Check charging and watch-phone connections. Fall events, alerts, monitoring, and live context require supported app state and available network connections.",
        limitations: "Wellness context is non-medical. Detection, delivery, and response are not guaranteed. Keep a backup plan for low battery, disconnected devices, or missing signal. For immediate danger, contact local emergency services directly.",
      }}
      proofBlocks={[
        { claim: "Voice-enabled Panic Alarm", detail: "Use a configured voice command on a supported setup when the wearer cannot reach the phone or watch." },
        { claim: "Supported wellness analysis", detail: "MySentry compares supported readings with a personal baseline for informational context. Available signals depend on device and permissions; this is not diagnosis." },
        { claim: "One connected response", detail: "With required permissions and connectivity, MySentry connects configured family and permitted phone context in the same event. The 24/7 monitoring team joins that response when professional monitoring is active." },
      ]}
      relatedLinks={[
        { text: "Apple Watch vs MySentry", href: "/compare/apple-watch-fall-detection-vs-mysentry" },
        { text: "24/7 Professional Monitoring", href: "/features/24-7-professional-monitoring" },
        { text: "Panic Alarm App", href: "/features/panic-button-app" },
        { text: "Compare Plans", href: "/pricing#pricing-plans" },
      ]}
      heroImage="/images/happy-senior-watch-800w.jpg"
    />
  );
}
